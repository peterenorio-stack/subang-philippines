"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type AuditRow = {
  request_id: string;
  membership_number: string;
  member_name: string;
  member_reason: string;
  proposed_changes: Record<string, string>;
  previous_values: Record<string, string | null>;
  status: "approved" | "rejected";
  submitted_at: string;
  reviewed_at: string | null;
  reviewer_name: string;
  review_reason: string;
  is_self_approval: boolean;
  audit_created_at: string;
};

type ProfileRequest = {
  request_id: string;
  membership_id: string;
  membership_number: string;
  member_name: string;
  proposed_changes: Record<string, string>;
  previous_values: Record<string, string | null>;
  member_reason: string;
  submitted_at: string;
};

const labels: Record<string, string> = {
  full_name: "Full / legal name",
  preferred_name: "Preferred name",
  contact_email: "Contact email",
  phone_number: "Phone number",
  residential_address: "Residential address",
  permanent_address: "Permanent address",
  emergency_contact_name: "Emergency contact name",
  emergency_contact_phone: "Emergency contact phone",
  emergency_contact_relationship: "Emergency contact relationship",
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });
}

export default function MemberProfileUpdateQueue() {
  const supabase = useMemo(() => createClient(), []);
  const [requests, setRequests] = useState<ProfileRequest[]>([]);
  const [history, setHistory] = useState<AuditRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: rpcError } = await supabase.rpc("get_pending_member_profile_update_requests");
    if (rpcError) {
      setError(rpcError.message);
      setRequests([]);
    } else {
      setRequests((data ?? []) as ProfileRequest[]);
    }
    setLoading(false);
  }, [supabase]);


  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError("");
    const { data, error: rpcError } = await supabase.rpc("get_member_profile_update_audit_history");
    if (rpcError) {
      setHistoryError(rpcError.message);
      setHistory([]);
    } else {
      setHistory((data ?? []) as AuditRow[]);
    }
    setHistoryLoading(false);
  }, [supabase]);

  useEffect(() => {
    void load();
    void loadHistory();
  }, [load, loadHistory]);


  async function review(request: ProfileRequest, approve: boolean) {
    const reason = (reasons[request.request_id] ?? "").trim();
    if (reason.length < 10) {
      setError("Enter a review reason of at least 10 characters before recording a decision.");
      return;
    }
    const confirmed = window.confirm(
      `${approve ? "Approve" : "Reject"} the profile correction request for ${request.member_name} (${request.membership_number})?`
    );
    if (!confirmed) return;

    setBusyId(request.request_id);
    setError("");
    setNotice("");
    const { error: rpcError } = await supabase.rpc("review_member_profile_update_request", {
      p_request_id: request.request_id,
      p_approve: approve,
      p_reason: reason,
    });
    setBusyId("");
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setNotice(`The request for ${request.member_name} was ${approve ? "approved" : "rejected"} and recorded in the audit trail.`);
    setReasons((current) => {
      const next = { ...current };
      delete next[request.request_id];
      return next;
    });
    await Promise.all([load(), loadHistory()]);
  }

  return (
    <section className="mt-8 border border-[#470112]/10 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#00619F]">Authorized review only</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Pending member profile corrections</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
            Review the member's existing information against each proposed correction. Approval updates the current profile only. The original membership application remains unchanged. The database independently enforces reviewer authorization and prevents self-review.
          </p>
        </div>
        <button type="button" onClick={() => void load()} disabled={loading} className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">
          {loading ? "Refreshing…" : "Refresh queue"}
        </button>
      </div>

      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-[#045B01]/20 bg-[#045B01]/5 px-4 py-3 text-sm text-[#045B01]">{notice}</p>}

      <div className="mt-6 space-y-5">
        {requests.map((request) => (
          <article key={request.request_id} className="border border-[#470112]/15 p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#470112]">{request.member_name}</h3>
                <p className="mt-1 text-xs text-[#241b1d]/55">{request.membership_number} · Submitted {formatDate(request.submitted_at)}</p>
              </div>
              <span className="bg-[#FBF7ED] px-3 py-1 text-xs font-bold text-[#76551D]">PENDING REVIEW</span>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-[#faf7f2] text-xs uppercase tracking-wide text-[#045B01]">
                  <tr>
                    <th className="px-3 py-3">Field</th>
                    <th className="px-3 py-3">Value when submitted</th>
                    <th className="px-3 py-3">Proposed value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#470112]/10">
                  {Object.entries(request.proposed_changes ?? {}).map(([key, value]) => (
                    <tr key={key}>
                      <td className="px-3 py-3 font-bold text-[#470112]">{labels[key] ?? key}</td>
                      <td className="max-w-xs whitespace-pre-wrap break-words px-3 py-3 text-[#241b1d]/65">{request.previous_values?.[key] || "Not recorded"}</td>
                      <td className="max-w-xs whitespace-pre-wrap break-words px-3 py-3 font-semibold text-[#00619F]">{String(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-sm leading-6 text-[#241b1d]/75"><strong>Member's reason:</strong> {request.member_reason}</p>
            <label className="mt-5 block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#045B01]">Review reason (required for approval or rejection)</span>
              <textarea
                value={reasons[request.request_id] ?? ""}
                onChange={(event) => setReasons((current) => ({ ...current, [request.request_id]: event.target.value }))}
                rows={2}
                minLength={10}
                maxLength={2000}
                placeholder="Record the basis for your decision. Minimum 10 characters."
                className="w-full border border-[#470112]/20 px-3 py-3 text-sm text-[#241b1d] outline-none focus:border-[#00619F]"
              />
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={!!busyId} onClick={() => void review(request, true)} className="bg-[#045B01] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
                {busyId === request.request_id ? "Recording…" : "Approve correction"}
              </button>
              <button type="button" disabled={!!busyId} onClick={() => void review(request, false)} className="border border-red-200 px-4 py-3 text-sm font-bold text-red-700 disabled:opacity-50">
                Reject request
              </button>
            </div>
          </article>
        ))}
        {!loading && requests.length === 0 && !error && (
          <p className="border border-dashed border-[#470112]/20 px-5 py-10 text-center text-sm text-[#241b1d]/55">There are no pending member profile correction requests.</p>
        )}
        {loading && <p className="py-8 text-center text-sm text-[#241b1d]/55">Loading pending requests…</p>}
      </div>

      <section className="mt-12 border-t border-[#470112]/15 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#00619F]">Immutable decision records</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Profile correction audit history</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
              Reviewed decisions, reviewing officers, timestamps, and reasons. Self-approvals are explicitly identified.
            </p>
          </div>
          <button type="button" onClick={() => void loadHistory()} disabled={historyLoading} className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">
            {historyLoading ? "Refreshing…" : "Refresh history"}
          </button>
        </div>

        {historyError && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{historyError}</p>}
        <div className="mt-5 space-y-4">
          {history.map((entry) => (
            <article key={entry.request_id} className="border border-[#470112]/15 bg-white p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-[#470112]">{entry.member_name}</h3>
                  <p className="mt-1 text-xs text-[#241b1d]/55">{entry.membership_number} · Submitted {formatDate(entry.submitted_at)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={entry.status === "approved" ? "bg-[#045B01]/10 px-3 py-1 text-xs font-bold text-[#045B01]" : "bg-red-50 px-3 py-1 text-xs font-bold text-red-700"}>
                    {entry.status.toUpperCase()}
                  </span>
                  {entry.is_self_approval && (
                    <span className="border border-[#9A6A12]/40 bg-[#FBF7ED] px-3 py-1 text-xs font-extrabold text-[#76551D]">
                      SELF-APPROVED BY EXECUTIVE PRESIDENT
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <p><strong>Reviewed by:</strong> {entry.reviewer_name}</p>
                <p><strong>Review timestamp:</strong> {formatDate(entry.reviewed_at ?? entry.audit_created_at)}</p>
                <p className="sm:col-span-2"><strong>Review reason:</strong> {entry.review_reason}</p>
                <p className="sm:col-span-2"><strong>Member's reason:</strong> {entry.member_reason}</p>
              </div>

              <details className="mt-4 border-t border-[#470112]/10 pt-3">
                <summary className="cursor-pointer text-sm font-bold text-[#00619F]">View submitted and reviewed values</summary>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="bg-[#faf7f2] text-xs uppercase tracking-wide text-[#045B01]">
                      <tr>
                        <th className="px-3 py-2">Field</th>
                        <th className="px-3 py-2">Original value</th>
                        <th className="px-3 py-2">Proposed value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#470112]/10">
                      {Object.entries(entry.proposed_changes ?? {}).map(([key, value]) => (
                        <tr key={key}>
                          <td className="px-3 py-2 font-bold text-[#470112]">{labels[key] ?? key}</td>
                          <td className="whitespace-pre-wrap break-words px-3 py-2 text-[#241b1d]/65">{entry.previous_values?.[key] ?? "Not recorded"}</td>
                          <td className="whitespace-pre-wrap break-words px-3 py-2 font-semibold text-[#00619F]">{String(value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </article>
          ))}
          {!historyLoading && history.length === 0 && !historyError && (
            <p className="border border-dashed border-[#470112]/20 px-5 py-8 text-center text-sm text-[#241b1d]/55">No reviewed profile correction requests are recorded yet.</p>
          )}
          {historyLoading && <p className="py-6 text-center text-sm text-[#241b1d]/55">Loading audit history…</p>}
        </div>
      </section>
    </section>
  );
}
