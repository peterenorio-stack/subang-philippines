"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ChapterOption = {
  chapter_id: string;
  chapter_code: string;
  chapter_name: string;
  chapter_level: string;
};

type ApplicationRow = {
  application_id: string;
  application_number: string;
  applicant_name: string;
  chapter_name: string;
  chapter_type: string;
  application_status: string;
  submitted_at: string | null;
  last_updated_at: string | null;
};

const statusOptions = [
  ["", "All stages"],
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
  return value.replaceAll("_", " ").replace(/\\b\\w/g, letter => letter.toUpperCase());
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });
}

export default function ChapterMembershipProcessing() {
  const supabase = useMemo(() => createClient(), []);
  const [chapters, setChapters] = useState<ChapterOption[]>([]);
  const [chapterId, setChapterId] = useState("");
  const [status, setStatus] = useState("");
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loadingChapters, setLoadingChapters] = useState(true);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadChapters = useCallback(async () => {
    setLoadingChapters(true);
    setError("");
    const result = await supabase.rpc("get_chapter_membership_processing_options");
    if (result.error) {
      setError(result.error.message);
      setChapters([]);
      setChapterId("");
    } else {
      const rows = (result.data ?? []) as ChapterOption[];
      setChapters(rows);
      setChapterId(current => rows.some(row => row.chapter_id === current) ? current : rows[0]?.chapter_id ?? "");
    }
    setLoadingChapters(false);
  }, [supabase]);

  const loadApplications = useCallback(async () => {
    if (!chapterId) {
      setApplications([]);
      return;
    }
    setLoadingApplications(true);
    setError("");
    const result = await supabase.rpc("get_chapter_membership_application_register", {
      p_chapter_id: chapterId,
      p_status: status || null,
      p_limit: 100,
      p_offset: 0,
    });
    if (result.error) {
      setError(result.error.message);
      setApplications([]);
    } else {
      setApplications((result.data ?? []) as ApplicationRow[]);
    }
    setLoadingApplications(false);
  }, [chapterId, status, supabase]);

  useEffect(() => { void loadChapters(); }, [loadChapters]);
  useEffect(() => { void loadApplications(); }, [loadApplications]);

  const selectedChapter = chapters.find(chapter => chapter.chapter_id === chapterId);

  return (
    <div className="mt-8">
      <section className="border border-[#470112]/10 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <label className="block min-w-0 flex-1 text-sm font-bold text-[#241b1d]">
            Authorized chapter
            <select
              value={chapterId}
              onChange={event => setChapterId(event.target.value)}
              disabled={loadingChapters || chapters.length === 0}
              className="mt-2 block w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal disabled:bg-[#faf7f2]"
            >
              {chapters.length === 0 && <option value="">{loadingChapters ? "Loading authorized chapters…" : "No chapters assigned to your permissions"}</option>}
              {chapters.map(chapter => (
                <option key={chapter.chapter_id} value={chapter.chapter_id}>
                  {chapter.chapter_name} · {chapter.chapter_code}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold text-[#241b1d]">
            Application stage
            <select value={status} onChange={event => setStatus(event.target.value)} className="mt-2 block min-w-56 border border-[#470112]/20 bg-white px-4 py-3 font-normal">
              {statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => void loadApplications()} disabled={loadingApplications || !chapterId} className="border border-[#470112]/20 px-5 py-3 text-sm font-bold text-[#470112] disabled:opacity-50">
            {loadingApplications ? "Refreshing…" : "Refresh"}
          </button>
        </div>
        {selectedChapter && (
          <p className="mt-4 text-xs text-[#241b1d]/50">
            Showing applications assigned to {selectedChapter.chapter_name}. Access is checked again by the database for every request.
          </p>
        )}
      </section>

      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{notice}</p>}
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <section className="mt-6 border border-[#470112]/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#470112]/10 px-5 py-4">
          <div>
            <h2 className="font-extrabold text-[#470112]">Chapter application register</h2>
            <p className="mt-1 text-xs text-[#241b1d]/50">{applications.length} application(s) shown · Maximum 100 per view</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#470112] text-white">
              <tr>{["Application reference", "Applicant", "Stage", "Submitted", "Last updated"].map(label => <th key={label} className="px-5 py-3 font-bold">{label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#470112]/10">
              {applications.map(row => (
                <tr key={row.application_id} className="hover:bg-[#faf7f2]">
                  <td className="px-5 py-4 font-bold text-[#470112]">{row.application_number}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold">{row.applicant_name}</p>
                    <p className="mt-1 text-xs text-[#241b1d]/45">{row.chapter_name}</p>
                  </td>
                  <td className="px-5 py-4"><span className="inline-block rounded-full bg-[#f3eee8] px-3 py-1 text-xs font-semibold text-[#470112]">{prettyStatus(row.application_status)}</span></td>
                  <td className="px-5 py-4 text-xs text-[#241b1d]/60">{formatDate(row.submitted_at)}</td>
                  <td className="px-5 py-4 text-xs text-[#241b1d]/60">{formatDate(row.last_updated_at)}</td>
                </tr>
              ))}
              {!loadingApplications && applications.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">{chapterId ? "No applications found for this chapter and stage." : "Select an authorized chapter to view its applications."}</td></tr>
              )}
              {loadingApplications && <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">Loading chapter applications…</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 border-l-4 border-[#00619F] bg-white px-5 py-4">
        <h3 className="text-sm font-extrabold text-[#470112]">Processing authority and privacy</h3>
        <p className="mt-2 text-sm leading-6 text-[#241b1d]/65">
          This workspace displays only the limited application register for chapters your account is authorized to support. Confidential application details, national HR validation, and final membership decisions remain in their separately authorized workflows.
        </p>
      </div>
    </div>
  );
}
