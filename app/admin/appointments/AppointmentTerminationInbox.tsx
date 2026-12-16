"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type CaseRow = {
  case_id: string;
  case_number: string;
  target_officer_name: string;
  position_title: string;
  scope_name: string;
  scope_type: string;
  initiated_by_name: string;
  case_status: string;
  opened_at: string;
  closed_at: string | null;
};

const statusOptions = [
  ["", "All cases"],
  ["draft", "Draft"],
  ["awaiting_response", "Awaiting response"],
  ["under_review", "Under review"],
  ["decided", "Decided"],
  ["dismissed", "Dismissed"],
] as const;

function pretty(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

function dateLabel(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });
}

export default function AppointmentTerminationInbox() {
  const supabase = useMemo(() => createClient(), []);
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCases = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: rpcError } = await supabase.rpc("get_appointment_termination_case_inbox");
    if (rpcError) {
      setError(rpcError.message);
      setCases([]);
    } else {
      setCases((data ?? []) as CaseRow[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { void loadCases(); }, [loadCases]);

  const visibleCases = status ? cases.filter(item => item.case_status === status) : cases;

  return (
    <section className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#241b1d]/55">Confidential appointment termination register</p>
          <p className="mt-1 text-2xl font-extrabold text-[#470112]">
            {visibleCases.length}
            <span className="ml-2 text-sm font-semibold text-[#241b1d]/55">cases shown</span>
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-bold text-[#241b1d]">
            Filter by status
            <select value={status} onChange={event => setStatus(event.target.value)} className="mt-1 block min-w-48 border border-[#470112]/20 bg-white px-3 py-2 font-normal">
              {statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => void loadCases()} disabled={loading} className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">Unable to load the appointment register: {error}</p>}

      <div className="mt-6 overflow-x-auto border border-[#470112]/10 bg-white">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-[#470112] text-white">
            <tr>
              {["Case", "Officer / position", "Organizational scope", "Initiated by", "Status", "Opened"].map(label => (
                <th key={label} className="px-4 py-3 font-bold">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#470112]/10">
            {visibleCases.map(item => (
              <tr key={item.case_id} className="hover:bg-[#faf7f2]">
                <td className="px-4 py-4 align-top">
                  <p className="font-bold text-[#470112]">{item.case_number}</p>
                </td>
                <td className="px-4 py-4 align-top">
                  <p className="font-bold">{item.target_officer_name}</p>
                  <p className="mt-1 text-xs text-[#241b1d]/55">{item.position_title}</p>
                </td>
                <td className="px-4 py-4 align-top">
                  <p className="font-semibold">{item.scope_name}</p>
                  <p className="mt-1 text-xs text-[#241b1d]/50">{pretty(item.scope_type)}</p>
                </td>
                <td className="px-4 py-4 align-top">{item.initiated_by_name}</td>
                <td className="px-4 py-4 align-top">
                  <span className="inline-block rounded-full bg-[#f3eee8] px-2.5 py-1 text-xs font-semibold text-[#470112]">{pretty(item.case_status)}</span>
                </td>
                <td className="px-4 py-4 align-top text-xs text-[#241b1d]/60">{dateLabel(item.opened_at)}</td>
              </tr>
            ))}
            {!loading && visibleCases.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">No appointment termination cases are available to display.</td></tr>
            )}
            {loading && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">Loading authorized appointment cases…</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">
        Showing up to 100 cases permitted by the database access policy. Case grounds, responses, and documents are not exposed in this register.
      </p>
    </section>
  );
}
