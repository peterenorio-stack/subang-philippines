import { NextResponse } from "next/server";
import { Resend } from "resend";
import { generateApplicationPdf } from "@/lib/generateApplicationPdf";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Supabase is not configured.");
  return createSupabaseClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.rpc("get_public_membership_chapters");
    if (error) {
      console.error("Unable to load public membership chapters:", error.message);
      return NextResponse.json({ error: "Unable to load available chapters." }, { status: 503 });
    }
    return NextResponse.json({ chapters: data ?? [] });
  } catch (error) {
    console.error("Public chapter lookup failed:", error);
    return NextResponse.json({ error: "Unable to load available chapters." }, { status: 503 });
  }
}

const DECLARATION_TEXT = `
I hereby declare that all information provided in this application form is true, accurate, and complete to the best of my knowledge. I understand that any false, misleading, or incomplete information may result in the rejection of my membership application or termination of membership if discovered at a later date.

I consent to Subang verifying the information provided in this application form through appropriate means, including but not limited to contacting references, employers, educational institutions, and government authorities.

I understand and agree that submission of this application does not guarantee membership in Subang, and membership acceptance is subject to review and approval by Subang's membership committee.
`.trim();

const PRIVACY_CONSENT_TEXT = `
I, ________________________________, hereby consent to the collection, processing, and storage of my personal information by Subang in accordance with the provisions of the Data Privacy Act of 2012 of the Philippines (Republic Act No. 10173). I understand that the information provided by me will be used solely for the purpose of processing my membership application.

I. Collection of Personal Information and Purpose of Collection

I understand that the personal information collected may include but is not limited to full name, date of birth, contact information (address, email, phone number), identification documents (e.g., ID card, passport), employment or educational background, and other relevant information necessary for the membership application process.

The personal information provided will be used for the following purposes: verifying identity and eligibility for membership, contacting applicants regarding their application status, internal record keeping, and complying with legal obligations and regulatory requirements.

II. Confidentiality and Security

I acknowledge that Subang is committed to ensuring the confidentiality, integrity, and security of my personal information. Appropriate technical and organizational measures will be implemented to prevent unauthorized access, use, or disclosure of my personal information.

III. Data Retention

I understand that my personal information will be retained only for as long as necessary to fulfill the purposes outlined in this consent form or as required by law. Upon the completion of the membership application process, my personal information will be securely disposed of in accordance with Subang's data retention policies.

IV. Consent Withdrawal

I understand that I have the right to withdraw my consent at any time by notifying Subang in writing. However, I acknowledge that withdrawing my consent may affect the processing of my membership application.

V. Rights of Data Subjects

I acknowledge that as a data subject, I have the following rights under the Data Privacy Act of 2012: the right to be informed, the right to access, the right to object, and the right to erasure or blocking.

By signing below, I confirm that I have read and understood the terms of this consent form and voluntarily agree to the collection, processing, and storage of my personal information by Subang in accordance with the Data Privacy Act of 2012.
`.trim();

export async function POST(request: Request) {
  const diagnosticId = `APP-${Date.now()}`;

  try {
    console.log(`[${diagnosticId}] Application submission started.`);

    const body = await request.json();

    console.log(`[${diagnosticId}] Request body received.`, {
      hasFullName: Boolean(body.fullName),
      hasEmailAddress: Boolean(body.emailAddress),
      hasPrivacyConsent: Boolean(body.privacyConsent),
      hasDeclarationAgreement: Boolean(body.declarationAgreement),
      hasHoneypotValue: Boolean(body.website),
    });

    // Basic anti-spam honeypot.
    if (body.website) {
      console.warn(`[${diagnosticId}] Honeypot triggered.`);

      return NextResponse.json(
        { error: "Invalid submission." },
        { status: 400 }
      );
    }

    const requiredFields = [
      "preferredChapterUnitId",
      "fullName",
      "dateOfBirth",
      "placeOfBirth",
      "nationality",
      "civilStatus",
      "gender",
      "residentialAddress",
      "permanentAddress",
      "barangay",
      "cityMunicipality",
      "postalCode",
      "province",
      "phoneNumber",
      "emailAddress",
      "emergencyContactName",
      "emergencyContactPhone",
      "emergencyContactRelationship",
      "idType",
      "idNumber",
      "issuingAuthority",
      "dateIssued",
      "dateOfExpiry",
      "currentOccupation",
      "highestEducationalAttainment",
      "reasonForJoining",
      "declarationSignature",
      "declarationDate",
      "declarationAgreement",
      "consentSignature",
      "consentDate",
      "privacyConsent",
    ];

    const missingFields = requiredFields.filter((field) => {
      const value = body[field];

      if (Array.isArray(value)) {
        return value.length === 0;
      }

      return (
        value === undefined ||
        value === null ||
        String(value).trim() === ""
      );
    });

    if (missingFields.length > 0) {
      console.warn(`[${diagnosticId}] Required fields missing:`, missingFields);

      return NextResponse.json(
        {
          error: "Please complete all required fields.",
          fields: missingFields,
          diagnosticId,
        },
        { status: 400 }
      );
    }

    console.log(`[${diagnosticId}] Required field validation passed.`);

    // Persist the application first. Email and PDF delivery are supplementary;
    // a mail-service failure must never cause an applicant to submit twice.
    const supabase = getSupabase();
    const preferredChapterUnitId = String(body.preferredChapterUnitId || "");
    const submittedDetails = { ...body };
    delete submittedDetails.website;
    delete submittedDetails.preferredChapterUnitId;

    const { data: submission, error: submissionError } = await supabase.rpc(
      "submit_public_membership_application",
      {
        p_preferred_chapter_unit_id: preferredChapterUnitId,
        p_submitted_details: submittedDetails,
      }
    );

    if (submissionError || !submission) {
      console.error(`[${diagnosticId}] Database submission failed:`, submissionError?.message);
      return NextResponse.json(
        { error: "We could not record your application. Please try again later or contact Subang support.", diagnosticId },
        { status: 400 }
      );
    }

    const applicationReference = submission.application_number as string;
    const submittedAt = submission.submitted_at as string;
    const submissionDate = new Date(submittedAt).toLocaleDateString("en-PH", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Asia/Manila",
    });

    // Check email configuration after the database commit.
    const hasResendApiKey = Boolean(process.env.RESEND_API_KEY);
    const hrEmail = process.env.SUBANG_HR_EMAIL;

    console.log(`[${diagnosticId}] Email configuration:`, {
      hasResendApiKey,
      hasHrEmail: Boolean(hrEmail),
    });

    const applicationData = {
      ...submittedDetails,
      preferredChapterUnitId,
      applicationReference,
      submissionDate,
      declaration: DECLARATION_TEXT,
      privacyConsent: PRIVACY_CONSENT_TEXT,
      electronicSignature:
        body.consentSignature ||
        body.declarationSignature ||
        body.fullName,
      signatureDate:
        body.consentDate ||
        body.declarationDate ||
        submissionDate,
      issuingAuthority:
        body.issuingAuthority ||
        body.issuingCountryAuthority ||
        "",
    };

    let pdfGenerated = false;
    const emailResult = async (emailSent: boolean) =>
      NextResponse.json({
        success: true,
        applicationReference,
        submissionDate,
        pdfGenerated,
        emailSent,
        diagnosticId,
        message: "Application submitted successfully.",
      });

    if (!hasResendApiKey || !hrEmail) {
      console.warn(`[${diagnosticId}] Application saved; HR email notification is not configured.`);
      return emailResult(false);
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    console.log(`[${diagnosticId}] Starting PDF generation.`);

    let pdfBytes: Uint8Array;

    try {
      pdfBytes = await generateApplicationPdf(applicationData);

      pdfGenerated = true;
      console.log(`[${diagnosticId}] PDF generated successfully.`, {
        pdfSizeBytes: pdfBytes.length,
      });
    } catch (pdfError) {
      console.error(`[${diagnosticId}] PDF generation failed:`, pdfError);

      return emailResult(false);
    }

    const safeName = String(body.fullName)
      .replace(/[^a-zA-Z0-9\s_-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .substring(0, 80);

    const filename = `SUBANG-Membership-Application-${
      safeName || "Applicant"
    }.pdf`;

    console.log(`[${diagnosticId}] Preparing Resend email.`, {
      from: "onboarding@resend.dev",
      toDomain: hrEmail.split("@")[1] || "invalid",
      subject: `New Membership Application | ${applicationReference}`,
      attachmentFilename: filename,
      attachmentSizeBytes: pdfBytes.length,
    });

    let resendData;
    let resendError;

    try {
      const result = await resend.emails.send({
        from: "Subang Philippines <onboarding@resend.dev>",
        to: [hrEmail],
        subject: `New Membership Application | ${applicationReference}`,
        text: [
          "A new Subang Philippines membership application has been submitted.",
          "",
          `Application Reference: ${applicationReference}`,
          `Applicant: ${body.fullName}`,
          `Applicant Email: ${body.emailAddress}`,
          `Submission Date: ${submissionDate}`,
          "",
          "The completed membership application form is attached as a PDF.",
        ].join("\n"),
        attachments: [
          {
            filename,
            content: Buffer.from(pdfBytes),
          },
        ],
      });

      resendData = result.data;
      resendError = result.error;

      console.log(`[${diagnosticId}] Resend response received:`, {
        data: resendData,
        error: resendError,
      });
    } catch (resendException) {
      console.error(
        `[${diagnosticId}] Resend SDK threw an exception:`,
        resendException
      );

      return emailResult(false);
    }

    if (resendError) {
      console.error(`[${diagnosticId}] Resend rejected the email:`, {
        name: resendError.name,
        message: resendError.message,
        statusCode: resendError.statusCode,
        error: resendError,
      });

      return emailResult(false);
    }

    console.log(`[${diagnosticId}] EMAIL SENT SUCCESSFULLY.`, {
      applicationReference,
      resendEmailId: resendData?.id,
    });

    return NextResponse.json({
      success: true,
      applicationReference,
      submissionDate,
      pdfGenerated: true,
      emailSent: true,
      resendEmailId: resendData?.id || null,
      diagnosticId,
      message: "Application submitted successfully.",
    });
  } catch (error) {
    console.error(`[${diagnosticId}] Application submission failed:`, error);

    return NextResponse.json(
      {
        error:
          "Unable to process the application at this time. Please try again later.",
        diagnosticId,
      },
      { status: 500 }
    );
  }
}
