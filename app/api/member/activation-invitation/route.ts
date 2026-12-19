import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let invitationId: string | null = null;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in with an authorized HR/Membership or National Executive President account." }, { status: 401 });
    }

    const body = await request.json();
    const membershipNumber = String(body.membershipNumber ?? "").trim();
    const recipientEmail = String(body.recipientEmail ?? "").trim().toLowerCase();
    if (!membershipNumber || !recipientEmail) {
      return NextResponse.json({ error: "Membership number and recipient email are required." }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("create_member_account_invitation", {
      p_membership_number: membershipNumber,
      p_recipient_email: recipientEmail,
      p_expires_in_hours: 72,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    invitationId = data?.invitation_id ?? null;
    const token = String(data?.token ?? "");
    const email = String(data?.recipient_email ?? recipientEmail);
    if (!invitationId || token.length < 40) {
      if (invitationId) {
        await supabase.rpc("revoke_member_account_invitation", {
          p_invitation_id: invitationId,
          p_reason: "Invitation token preparation failed.",
        });
      }
      return NextResponse.json({ error: "The invitation could not be prepared. Please try again." }, { status: 500 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      await supabase.rpc("revoke_member_account_invitation", {
        p_invitation_id: invitationId,
        p_reason: "Invitation email service is not configured.",
      });
      return NextResponse.json({ error: "The invitation email service is not configured. No active invitation was left behind." }, { status: 503 });
    }

    const configuredBaseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    const trustedBaseUrl = configuredBaseUrl
      || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : null)
      || (process.env.NODE_ENV === "development" ? new URL(request.url).origin : null);
    if (!trustedBaseUrl) {
      await supabase.rpc("revoke_member_account_invitation", {
        p_invitation_id: invitationId,
        p_reason: "A trusted application base URL is not configured.",
      });
      return NextResponse.json({ error: "The application URL is not configured. No active invitation was left behind." }, { status: 503 });
    }
    let origin: string;
    try {
      const parsedBaseUrl = new URL(trustedBaseUrl);
      if (parsedBaseUrl.protocol !== "https:" && parsedBaseUrl.hostname !== "localhost") {
        throw new Error("The configured application URL must use HTTPS.");
      }
      origin = parsedBaseUrl.origin;
    } catch {
      await supabase.rpc("revoke_member_account_invitation", {
        p_invitation_id: invitationId,
        p_reason: "The configured application URL is invalid or insecure.",
      });
      return NextResponse.json({ error: "The application URL is invalid. No active invitation was left behind." }, { status: 503 });
    }
    const invitationUrl = origin + "/member/activate?invite=" + encodeURIComponent(token);
    const resend = new Resend(apiKey);
    let deliveryError: string | null = null;
    try {
      const result = await resend.emails.send({
        from: "Subang Philippines <noreply@subangphilippines.org>",
        to: [email],
        subject: "Your Subang member portal activation invitation",
        text: [
          "You have been invited to activate your existing Subang Philippines membership account.",
          "",
          "Open this secure, single-use link using the email address this invitation was sent to:",
          invitationUrl,
          "",
          "The link expires in 72 hours. If you were not expecting this invitation, you may ignore this email or contact Subang HR/Membership.",
          "",
          "Subang Philippines",
          "Live. Create. Inspire.",
        ].join("\n"),
      });
      deliveryError = result.error?.message ?? null;
    } catch (error) {
      deliveryError = error instanceof Error ? error.message : "Unknown email delivery error";
    }

    if (deliveryError) {
      await supabase.rpc("revoke_member_account_invitation", {
        p_invitation_id: invitationId,
        p_reason: "Resend delivery failed.",
      });
      return NextResponse.json({ error: "The invitation could not be emailed. The invitation was revoked; please verify the address and try again." }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      recipientEmail: email,
      expiresAt: data.expires_at,
      message: "The invitation email was sent successfully.",
    });
  } catch (error) {
    console.error("Member activation invitation failed:", error);
    return NextResponse.json({ error: "Unable to send the invitation. Please try again." }, { status: 500 });
  }
}
