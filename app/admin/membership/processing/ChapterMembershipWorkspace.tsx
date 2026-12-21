"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Chapter = { chapter_id: string; chapter_code: string; chapter_name: string; chapter_level: string };
type Application = { application_id: string; application_number: string; applicant_name: string; chapter_name: string; chapter_type: string; application_status: string; submitted_at: string | null; last_updated_at: string | null };
type Dossier = { application?: any; assessments?: any[]; internship?: any; service_hours?: { records?: any[]; totals?: any }; examinations?: any[]; chapter_endorsements?: any[]; events?: any[] };

const statuses = [["", "All statuses"], ["submitted", "Submitted"], ["under_review", "Under review"], ["internship", "Internship"], ["membership_interview", "Membership interview"], ["examination", "Examination"], ["chapter_endorsement", "Chapter endorsement"], ["hr_validation", "HR validation"], ["for_final_approval", "For final approval"], ["deferred", "Deferred"], ["approved", "Approved"], ["rejected", "Rejected"], ["withdrawn", "Withdrawn"]];

function label(value: unknown) { return String(value ?? "—").replaceAll("_", " ").replace(/\b\w/g, x => x.toUpperCase()); }
function date(value: string | null | undefined) { if (!value) return "—"; const d = new Date(value); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }); }
function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="border-t border-[#470112]/10 pt-5"><h3 className="text-sm font-extrabold uppercase tracking-wide text-[#470112]">{title}</h3><div className="mt-3">{children}</div></section>; }
function Empty({ children }: { children: React.ReactNode }) { return <p className="rounded border border-dashed border-[#470112]/15 px-4 py-4 text-sm text-[#241b1d]/55">{children}</p>; }

export default function ChapterMembershipWorkspace() {
  const supabase = useMemo(() => createClient(), []);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterId, setChapterId] = useState("");
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState<Application[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loadingChapters, setLoadingChapters] = useState(true);
  const [loadingRows, setLoadingRows] = useState(false);
  const [loadingDossier, setLoadingDossier] = useState(false);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const loadChapters = useCallback(async () => {
    setLoadingChapters(true); setError("");
    const result = await supabase.rpc("get_chapter_membership_processing_options");
    if (result.error) { setError(result.error.message); setChapters([]); }
    else {
      const list = (result.data ?? []) as Chapter[];
      setChapters(list);
      setChapterId(current => list.some(item => item.chapter_id === current) ? current : (list[0]?.chapter_id ?? ""));
    }
    setLoadingChapters(false);
  }, [supabase]);

  const loadRows = useCallback(async () => {
    if (!chapterId) { setRows([]); setSelectedId(""); setDossier(null); return; }
    setLoadingRows(true); setError("");
    const result = await supabase.rpc("get_chapter_membership_application_register", { p_chapter_id: chapterId, p_status: status || null, p_limit: 100, p_offset: 0 });
    if (result.error) { setError(result.error.message); setRows([]); }
    else {
      const list = (result.data ?? []) as Application[];
      setRows(list);
      if (!list.some(row => row.application_id === selectedId)) { setSelectedId(""); setDossier(null); }
    }
    setLoadingRows(false);
  }, [chapterId, status, selectedId, supabase]);

  useEffect(() => { void loadChapters(); }, [loadChapters]);
  useEffect(() => { void loadRows(); }, [loadRows]);

  async function beginReview() {
    if (!selectedId || dossier?.application?.status !== "submitted" || actionBusy) return;
    setActionBusy(true); setError(""); setActionMessage("");
    const result = await supabase.rpc("begin_membership_application_review", { p_application_id: selectedId });
    setActionBusy(false);
    if (result.error) { setError(result.error.message); return; }
    setActionMessage("Application review has been started. The database recorded the status change and processing event.");
    await openDossier(selectedId);
    await loadRows();
  }

  async function openDossier(id: string) {
    setSelectedId(id); setDossier(null); setLoadingDossier(true); setError("");
    const result = await supabase.rpc("get_chapter_membership_application_dossier", { p_application_id: id });
    setLoadingDossier(false);
    if (result.error) { setError(result.error.message); return; }
    setDossier((result.data ?? null) as Dossier | null);
  }

  const app = dossier?.application;
  const applicant = app?.applicant ?? {};
  const totals = dossier?.service_hours?.totals ?? {};
  const hours = dossier?.service_hours?.records ?? [];

  return <div className="mt-8">
    <div className="grid gap-4 border border-[#470112]/10 bg-white p-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,.55fr)_auto] md:items-end">
      <label className="block text-sm font-bold text-[#241b1d]">Authorized chapter
        <select value={chapterId} onChange={e => { setChapterId(e.target.value); setSelectedId(""); setDossier(null); }} disabled={loadingChapters || !chapters.length} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal">
          {!chapters.length && <option value="">{loadingChapters ? "Loading chapter access…" : "No chapter access available"}</option>}
          {chapters.map(c => <option key={c.chapter_id} value={c.chapter_id}>{c.chapter_name} · {label(c.chapter_level)}</option>)}
        </select>
      </label>
      <label className="block text-sm font-bold text-[#241b1d]">Application status
        <select value={status} onChange={e => setStatus(e.target.value)} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal">
          {statuses.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      </label>
      <button type="button" onClick={() => { void loadChapters(); void loadRows(); }} disabled={loadingRows || loadingChapters} className="border border-[#470112]/20 px-4 py-3 text-sm font-bold text-[#470112] disabled:opacity-50">Refresh</button>
    </div>

    {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
    {!loadingChapters && !chapters.length && !error && <div className="mt-6"><Empty>Your account currently has no chapter-level membership processing or endorsement permissions.</Empty></div>}

    {!!chapters.length && <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,.95fr)]">
      <section className="min-w-0">
        <div className="mb-3"><p className="text-sm text-[#241b1d]/55">Applications in this chapter</p><p className="text-2xl font-extrabold text-[#470112]">{rows.length} <span className="text-sm font-semibold text-[#241b1d]/55">shown</span></p></div>
        <div className="overflow-x-auto border border-[#470112]/10 bg-white"><table className="w-full min-w-[590px] text-left text-sm">
          <thead className="bg-[#470112] text-white"><tr>{["Application", "Applicant", "Status", "Submitted", ""].map(x => <th key={x} className="px-3 py-3 font-bold">{x}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#470112]/10">
            {rows.map(row => <tr key={row.application_id} className={selectedId === row.application_id ? "bg-[#faf7f2]" : "hover:bg-[#faf7f2]"}>
              <td className="px-3 py-4 align-top"><p className="font-bold text-[#470112]">{row.application_number}</p><p className="mt-1 text-xs text-[#241b1d]/45">Updated {date(row.last_updated_at)}</p></td>
              <td className="px-3 py-4 align-top font-semibold">{row.applicant_name}</td>
              <td className="px-3 py-4 align-top"><span className="rounded-full bg-[#f3eee8] px-2 py-1 text-xs font-semibold text-[#470112]">{label(row.application_status)}</span></td>
              <td className="px-3 py-4 align-top text-xs text-[#241b1d]/55">{date(row.submitted_at)}</td>
              <td className="px-3 py-4 align-top"><button type="button" onClick={() => void openDossier(row.application_id)} className="whitespace-nowrap border border-[#00619F]/25 px-3 py-2 text-xs font-bold text-[#00619F]">Open</button></td>
            </tr>)}
            {!loadingRows && !rows.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-[#241b1d]/50">No applications found for this chapter and status.</td></tr>}
            {loadingRows && <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-[#241b1d]/50">Loading chapter applications…</td></tr>}
          </tbody>
        </table></div>
        <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">Only applications assigned to the selected chapter appear here. Private application details and national HR validation records are excluded.</p>
      </section>

      <aside className="min-w-0 border border-[#470112]/10 bg-white p-5 md:p-6">
        {!selectedId ? <div className="py-12 text-center"><p className="font-bold text-[#470112]">Chapter application dossier</p><p className="mt-2 text-sm text-[#241b1d]/55">Choose an application to inspect its processing history.</p></div>
        : loadingDossier ? <p className="py-12 text-center text-sm text-[#241b1d]/55">Loading chapter dossier…</p>
        : app ? <div className="space-y-5">
          <div><p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#00619F]">Chapter dossier</p><h2 className="mt-2 text-xl font-extrabold text-[#470112]">{applicant.full_name ?? "Applicant"}</h2><p className="mt-1 text-sm text-[#241b1d]/55">{app.application_number}</p><span className="mt-3 inline-block rounded-full bg-[#f3eee8] px-3 py-1 text-xs font-semibold text-[#470112]">{label(app.status)}</span>{app.status === "submitted" && <div className="mt-4"><button type="button" onClick={() => void beginReview()} disabled={actionBusy} className="bg-[#470112] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{actionBusy ? "Starting review…" : "Begin application review"}</button><p className="mt-2 text-xs leading-5 text-[#241b1d]/50">The database checks your active profile, chapter processing permission, and that you are not the applicant before allowing this action.</p></div>}</div>
          {actionMessage && <p role="status" className="border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-800">{actionMessage}</p>}
          <Section title="Application overview"><dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs text-[#241b1d]/50">Chapter</dt><dd className="mt-1 font-semibold">{app.chapter_name ?? "—"}</dd></div>
            <div><dt className="text-xs text-[#241b1d]/50">Chapter level</dt><dd className="mt-1 font-semibold">{label(app.chapter_level)}</dd></div>
            <div><dt className="text-xs text-[#241b1d]/50">Submitted</dt><dd className="mt-1 font-semibold">{date(app.submitted_at)}</dd></div>
            <div><dt className="text-xs text-[#241b1d]/50">Updated</dt><dd className="mt-1 font-semibold">{date(app.updated_at)}</dd></div>
          </dl></Section>
          <Section title="Assessments">{dossier?.assessments?.length ? <div className="space-y-3">{dossier.assessments.map(item => <div key={item.id} className="border-l-2 border-[#00619F]/30 pl-3 text-sm"><p className="font-bold">{label(item.assessment_type)} · {label(item.outcome)}</p><p className="text-xs text-[#241b1d]/50">{item.assessed_by_name} · {item.assessment_date ?? "Date not recorded"}</p>{item.findings && <p className="mt-1 whitespace-pre-wrap text-[#241b1d]/70">{item.findings}</p>}{item.recommendation && <p className="mt-1 text-xs text-[#241b1d]/65">Recommendation: {item.recommendation}</p>}</div>)}</div> : <Empty>No assessments recorded.</Empty>}</Section>
          <Section title="Internship">{dossier?.internship ? <div className="space-y-1 text-sm"><p className="font-bold">{label(dossier.internship.status)}</p><p>Supervisor: {dossier.internship.supervisor_name ?? "—"}</p><p>Start date: {dossier.internship.starts_on ?? "—"}</p><p>Expected completion: {dossier.internship.expected_completion_on ?? "—"}</p><p>Completed: {dossier.internship.completed_on ?? "—"}</p>{dossier.internship.completion_remarks && <p className="whitespace-pre-wrap text-[#241b1d]/70">{dossier.internship.completion_remarks}</p>}</div> : <Empty>No internship record.</Empty>}</Section>
          <Section title="Service hours">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Claimed", totals.claimed_hours], ["Verified", totals.verified_hours], ["Pending", totals.pending_hours], ["Rejected", totals.rejected_hours]].map(([name, value]) => <div key={String(name)} className="bg-[#faf7f2] p-3"><p className="text-xs text-[#241b1d]/50">{name}</p><p className="mt-1 text-lg font-extrabold text-[#470112]">{Number(value ?? 0).toLocaleString()}h</p></div>)}</div>
            {hours.length ? <div className="mt-4 space-y-3">{hours.map(item => <div key={item.id} className="border-t border-[#470112]/10 pt-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{item.activity_title}</p><span className="text-xs font-semibold text-[#470112]">{label(item.verification_status)}</span></div><p className="mt-1 text-xs text-[#241b1d]/50">{item.service_date} · {item.hours_claimed} hours · {item.submitted_by_name}</p>{item.activity_description && <p className="mt-1 whitespace-pre-wrap text-[#241b1d]/70">{item.activity_description}</p>}{item.evidence_reference && <p className="mt-1 break-all text-xs text-[#00619F]">Evidence: {item.evidence_reference}</p>}{item.verified_by_name && <p className="mt-1 text-xs text-[#241b1d]/55">Reviewed by {item.verified_by_name} · {date(item.verified_at)}</p>}{item.rejection_reason && <p className="mt-1 text-xs text-red-700">Reason: {item.rejection_reason}</p>}</div>)}</div> : <p className="mt-3"><Empty>No service-hour entries recorded.</Empty></p>}
          </Section>
          <Section title="Examination">{dossier?.examinations?.length ? <div className="space-y-3">{dossier.examinations.map(item => <div key={item.id} className="border-l-2 border-[#00619F]/30 pl-3 text-sm"><p className="font-bold">{label(item.result)} · {item.score}/{item.maximum_score}</p><p className="text-xs text-[#241b1d]/50">{item.examination_date} · Passing score: {item.passing_score} · {item.examined_by_name}</p>{item.remarks && <p className="mt-1 text-[#241b1d]/70">{item.remarks}</p>}</div>)}</div> : <Empty>No examination recorded.</Empty>}</Section>
          <Section title="Chapter endorsements">{dossier?.chapter_endorsements?.length ? <div className="space-y-3">{dossier.chapter_endorsements.map(item => <div key={item.id} className="border-l-2 border-[#00619F]/30 pl-3 text-sm"><p className="font-bold">{label(item.recommendation)}</p><p className="text-xs text-[#241b1d]/50">{item.endorsed_by_name} · {item.endorsement_date}</p><p className="mt-1 whitespace-pre-wrap">{item.justification}</p>{item.remarks && <p className="mt-1 text-xs text-[#241b1d]/65">{item.remarks}</p>}</div>)}</div> : <Empty>No chapter endorsement recorded.</Empty>}</Section>
          <Section title="Application history">{dossier?.events?.length ? <div className="space-y-3">{dossier.events.map(item => <div key={item.id} className="border-l-2 border-[#045B01]/30 pl-3 text-sm"><p className="font-bold">{label(item.event_type)}</p><p className="text-xs text-[#241b1d]/50">{date(item.created_at)} · {item.actor_name ?? "System"}</p>{item.description && <p className="mt-1 text-[#241b1d]/70">{item.description}</p>}{(item.previous_status || item.new_status) && <p className="mt-1 text-xs text-[#241b1d]/55">{label(item.previous_status)} → {label(item.new_status)}</p>}</div>)}</div> : <Empty>No application events recorded.</Empty>}</Section>
          <p className="border-t border-[#470112]/10 pt-4 text-xs leading-5 text-[#241b1d]/45">Private applicant details and national HR validation are not displayed in this chapter workspace. Workflow actions are being connected separately and remain governed by database permissions.</p>
        </div>
        : <div className="py-10"><Empty>The dossier could not be loaded. Check the error message above, then try again.</Empty></div>}
      </aside>
    </div>}
  </div>;
}
