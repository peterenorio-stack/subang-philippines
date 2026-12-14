"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ApplicationRow = {
  application_id: string;
  application_number: string;
  applicant_name: string;
  chapter_name: string;
  chapter_type: string;
  application_status: string;
  submitted_at: string | null;
  last_updated_at: string | null;
  decision_at: string | null;
};

type Dossier = Record<string, any>;

const statuses = [
  ["", "All applications"],
  ["submitted", "Submitted"],
  ["under_review", "Under review"],
  ["internship", "Internship"],
  ["membership_interview", "Membership interview"],
  ["examination", "Examination"],
  ["chapter_endorsement", "Chapter endorsement"],
  ["hr_validation", "HR validation"],
  ["for_final_approval", "For final approval"],
  ["deferred", "Deferred"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["withdrawn", "Withdrawn"],
] as const;

function prettyStatus(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-[#470112]/10 pt-5">
      <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#470112]">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function EmptyRows({ children }: { children: React.ReactNode }) {
  return <p className="rounded border border-dashed border-[#470112]/15 px-4 py-5 text-sm text-[#241b1d]/55">{children}</p>;
}

export default function MembershipInbox() {
  const supabase = useMemo(() => createClient(), []);
  const [status, setStatus] = useState("");
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [privateDetails, setPrivateDetails] = useState<Record<string, unknown> | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: rpcError } = await supabase.rpc("get_hr_membership_application_register", {
      p_status: status || null,
      p_limit: 100,
      p_offset: 0,
    });
    if (rpcError) {
      setError(rpcError.message);
      setApplications([]);
    } else {
      setApplications((data ?? []) as ApplicationRow[]);
    }
    setLoading(false);
  }, [status, supabase]);

  useEffect(() => { void loadApplications(); }, [loadApplications]);

  async function openDossier(applicationId: string) {
    setSelectedId(applicationId);
    setDossier(null);
    setPrivateDetails(null);
    setDossierLoading(true);
    setError("");
    const [dossierResult, detailsResult] = await Promise.all([
      supabase.rpc("get_hr_membership_application_dossier", {
        p_application_id: applicationId,
      }),
      supabase.rpc("get_hr_membership_application_details", {
        p_application_id: applicationId,
      }),
    ]);
    setDossierLoading(false);
    if (dossierResult.error || detailsResult.error) {
      setError(dossierResult.error?.message ?? detailsResult.error?.message ?? "Unable to load the secure application dossier.");
      return;
    }
    setDossier((dossierResult.data ?? null) as Dossier | null);
    setPrivateDetails((detailsResult.data ?? null) as Record<string, unknown> | null);
  }

  const application = dossier?.application;
  const assessments = Array.isArray(dossier?.assessments) ? dossier.assessments : [];
  const history = Array.isArray(dossier?.history) ? dossier.history : [];
  const endorsements = Array.isArray(dossier?.chapter_endorsements) ? dossier.chapter_endorsements : [];
  const validations = Array.isArray(dossier?.hr_validations) ? dossier.hr_validations : [];
  const service = dossier?.service_hours ?? {};
  const totals = service?.totals ?? {};

  return (
    <div className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#241b1d]/55">Authorized national HR/Membership register</p>
          <p className="mt-1 text-2xl font-extrabold text-[#470112]">{applications.length} <span className="text-sm font-semibold text-[#241b1d]/55">applications shown</span></p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="text-sm font-bold text-[#241b1d]">
            Filter by status
            <select value={status} onChange={event => setStatus(event.target.value)} className="mt-1 block min-w-52 border border-[#470112]/20 bg-white px-3 py-2 font-normal">
              {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => void loadApplications()} disabled={loading} className="self-end border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <section className="min-w-0">
          <div className="overflow-x-auto border border-[#470112]/10 bg-white">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#470112] text-white">
                <tr>
                  {["Application", "Applicant / chapter", "Status", "Submitted", ""].map(label => <th key={label} className="px-4 py-3 font-bold">{label}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#470112]/10">
                {applications.map(row => (
                  <tr key={row.application_id} className={selectedId === row.application_id ? "bg-[#faf7f2]" : "hover:bg-[#faf7f2]"}>
                    <td className="px-4 py-4 align-top">
                      <p className="font-bold text-[#470112]">{row.application_number}</p>
                      <p className="mt-1 text-xs text-[#241b1d]/45">Updated {formatDate(row.last_updated_at)}</p>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <p className="font-bold">{row.applicant_name}</p>
                      <p className="mt-1 text-xs text-[#241b1d]/55">{row.chapter_name}</p>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <span className="inline-block rounded-full bg-[#f3eee8] px-2.5 py-1 text-xs font-semibold text-[#470112]">{prettyStatus(row.application_status)}</span>
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-[#241b1d]/60">{formatDate(row.submitted_at)}</td>
                    <td className="px-4 py-4 align-top">
                      <button type="button" onClick={() => void openDossier(row.application_id)} className="whitespace-nowrap border border-[#00619F]/25 px-3 py-2 text-xs font-bold text-[#00619F]">View dossier</button>
                    </td>
                  </tr>
                ))}
                {!loading && applications.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[#241b1d]/50">No applications found for this status.</td></tr>
                )}
                {loading && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[#241b1d]/50">Loading application register…</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">Showing up to 100 applications, newest submissions first. This screen is read-only; application decisions remain governed by the database workflow.</p>
        </section>

        <aside className="min-w-0 border border-[#470112]/10 bg-white p-5 md:p-6">
          {!selectedId ? (
            <div className="py-12 text-center">
              <p className="text-sm font-bold text-[#470112]">Application dossier</p>
              <p className="mt-2 text-sm text-[#241b1d]/55">Select an application to review its recorded history and requirements.</p>
            </div>
          ) : dossierLoading ? (
            <p className="py-12 text-center text-sm text-[#241b1d]/55">Loading secure application dossier…</p>
          ) : dossier && application ? (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#00619F]">Application dossier</p>
                <h2 className="mt-2 text-xl font-extrabold text-[#470112]">{application.applicant_name}</h2>
                <p className="mt-1 text-sm text-[#241b1d]/55">{application.application_number}</p>
                <span className="mt-3 inline-block rounded-full bg-[#f3eee8] px-3 py-1 text-xs font-semibold text-[#470112]">{prettyStatus(application.status)}</span>
              </div>
              <Section title="Application details">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-xs text-[#241b1d]/50">Chapter</dt><dd className="mt-1 font-semibold">{application.chapter_name ?? "—"}</dd></div>
                  <div><dt className="text-xs text-[#241b1d]/50">Chapter type</dt><dd className="mt-1 font-semibold">{application.chapter_type ?? "—"}</dd></div>
                  <div><dt className="text-xs text-[#241b1d]/50">Submitted</dt><dd className="mt-1 font-semibold">{formatDate(application.submitted_at)}</dd></div>
                  <div><dt className="text-xs text-[#241b1d]/50">Last updated</dt><dd className="mt-1 font-semibold">{formatDate(application.updated_at)}</dd></div>
                </dl>
                {application.applicant_notes && <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#241b1d]/75">{application.applicant_notes}</p>}
                {application.decision_reason && <p className="mt-3 text-sm"><strong>Decision reason:</strong> {application.decision_reason}</p>}
                {application.withdrawal_reason && <p className="mt-3 text-sm"><strong>Withdrawal reason:</strong> {application.withdrawal_reason}</p>}
                {application.reapplication_eligible_on && <p className="mt-3 text-sm"><strong>Eligible to reapply:</strong> {application.reapplication_eligible_on}</p>}
              </Section>
              <Section title="Confidential applicant information">
                {privateDetails ? (
                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    {Object.entries(privateDetails).filter(([key]) => !["declarationAgreement", "privacyConsent", "website"].includes(key)).map(([key, value]) => (
                      <div key={key} className="min-w-0">
                        <dt className="text-xs font-semibold text-[#241b1d]/50">{key.replace(/([A-Z])/g, " $1").replace(/^./, letter => letter.toUpperCase())}</dt>
                        <dd className="mt-1 break-words whitespace-pre-wrap font-medium text-[#241b1d]/85">{Array.isArray(value) ? value.join(", ") : String(value ?? "—")}</dd>
                      </div>
                    ))}
                    <div><dt className="text-xs font-semibold text-[#241b1d]/50">Declaration confirmed</dt><dd className="mt-1 font-medium">Yes</dd></div>
                    <div><dt className="text-xs font-semibold text-[#241b1d]/50">Privacy consent confirmed</dt><dd className="mt-1 font-medium">Yes</dd></div>
                  </dl>
                ) : <EmptyRows>Private applicant details are unavailable.</EmptyRows>}
              </Section>
              <Section title="Assessments">
                {assessments.length ? <div className="space-y-3">{assessments.map((item: any) => <div key={item.assessment_id} className="border-l-2 border-[#00619F]/30 pl-3 text-sm"><p className="font-bold">{prettyStatus(item.assessment_type)} · {prettyStatus(item.outcome)}</p><p className="text-xs text-[#241b1d]/50">{item.assessor_name} · {item.assessment_date ?? "Date not recorded"}</p>{item.findings && <p className="mt-1 whitespace-pre-wrap text-[#241b1d]/70">{item.findings}</p>}</div>)}</div> : <EmptyRows>No assessments recorded.</EmptyRows>}
              </Section>
              <Section title="Internship and service hours">
                {dossier.internship ? <div className="text-sm"><p className="font-bold">{prettyStatus(dossier.internship.status)}</p><p className="mt-1 text-xs text-[#241b1d]/55">Supervisor: {dossier.internship.supervisor_name ?? "—"}</p><p className="mt-1 text-xs text-[#241b1d]/55">Started: {dossier.internship.starts_on ?? "—"} · Expected completion: {dossier.internship.expected_completion_on ?? "—"}</p></div> : <EmptyRows>No internship record.</EmptyRows>}
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[[ "Claimed", totals.claimed ], [ "Verified", totals.verified ], [ "Pending", totals.pending ], [ "Rejected", totals.rejected ]].map(([label, value]) => <div key={String(label)} className="bg-[#faf7f2] p-3"><p className="text-xs text-[#241b1d]/50">{label}</p><p className="mt-1 text-lg font-extrabold text-[#470112]">{Number(value ?? 0).toLocaleString()}h</p></div>)}
                </div>
              </Section>
              <Section title="Chapter endorsements">
                {endorsements.length ? <div className="space-y-3">{endorsements.map((item: any) => <div key={item.endorsement_id} className="text-sm"><p className="font-bold">{prettyStatus(item.recommendation)}</p><p className="text-xs text-[#241b1d]/50">{item.endorsed_by} · {item.endorsement_date}</p><p className="mt-1 text-[#241b1d]/70">{item.justification}</p></div>)}</div> : <EmptyRows>No chapter endorsement recorded.</EmptyRows>}
              </Section>
              <Section title="HR validations">
                {validations.length ? <div className="space-y-3">{validations.map((item: any) => <div key={item.validation_id} className="text-sm"><p className="font-bold">{prettyStatus(item.recommendation)}</p><p className="text-xs text-[#241b1d]/50">{item.reviewed_by} · {item.validation_date} · Requirements verified: {item.requirements_verified ? "Yes" : "No"}</p>{item.findings && <p className="mt-1 whitespace-pre-wrap text-[#241b1d]/70">{item.findings}</p>}</div>)}</div> : <EmptyRows>No HR validation recorded.</EmptyRows>}
              </Section>
              <Section title="Application history">
                {history.length ? <ol className="space-y-3">{history.map((item: any) => <li key={item.event_id} className="border-l-2 border-[#045B01]/30 pl-3"><p className="text-sm font-bold">{item.description ?? prettyStatus(item.event_type)}</p><p className="mt-1 text-xs text-[#241b1d]/50">{item.actor_name ?? "System"} · {formatDate(item.created_at)}</p>{item.previous_status && <p className="mt-1 text-xs text-[#241b1d]/60">{prettyStatus(item.previous_status)} → {prettyStatus(item.new_status ?? "")}</p>}</li>)}</ol> : <EmptyRows>No application events recorded.</EmptyRows>}
              </Section>
              {dossier.official_membership && <Section title="Official membership"><p className="font-bold text-[#470112]">{dossier.official_membership.membership_number}</p><p className="mt-1 text-sm">{prettyStatus(dossier.official_membership.status)} · {dossier.official_membership.chapter_name}</p></Section>}
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#241b1d]/55">The dossier could not be loaded. Check the authorization or try again.</div>
          )}
        </aside>
      </div>
    </div>
  );
}
