"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ActivationRequest = {
  request_id: string;
  membership_number: string;
  full_name: string;
  chapter_name: string;
  requested_email: string;
  requested_at: string;
};

function formatRequestedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });
}

export default function MemberActivationRequests() {
  const supabase = useMemo(() => createClient(), []);
  const [requests, setRequests] = useState<ActivationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: rpcError } = await supabase.rpc("get_pending_member_account_activations");
    if (rpcError) {
      setError(rpcError.message);
      setRequests([]);
    } else {
      setRequests((data ?? []) as ActivationRequest[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { void loadRequests(); }, [loadRequests]);

  async function review(request: ActivationRequest, approve: boolean) {
    if (approve) {
      const confirmed = window.confirm(
        `Confirm that you have independently verified the identity of ${request.full_name} and their entitlement to membership ${request.membership_number} before linking this account?`
      );
      if (!confirmed) return;
    }

    const reason = approve
      ? null
      : window.prompt("Reason for declining this account-linking request (optional):");
    if (!approve && reason === null) return;

    setBusyId(request.request_id);
    setError("");
    setNotice("");
    const { error: rpcError } = await supabase.rpc("review_member_account_activation", {
      p_request_id: request.request_id,
      p_approve: approve,
      p_reason: reason,
    });
    setBusyId("");

    if (rpcError) {
      setError(rpcError.message);
      return;
    }

    setNotice(approve
      ? `The account for ${request.full_name} has been linked to the verified membership.`
      : `The account-linking request for ${request.full_name} was declined.`);
    await loadRequests();
  }

  return (
    <section className="mt-8 border border-[#470112]/10 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#045B01]">Account administration</p>
          <h2 className="mt-2 text-xl font-extrabold text-[#470112]">Legacy member account requests</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-[#241b1d]/60">Only authorized HR/Membership personnel and the National Executive President can review these requests. Verify the member's identity independently before approving an account link.</p>
        </div>
        <button type="button" onClick={() => void loadRequests()} disabled={loading} className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">
          {loading ? "Refreshing…" : "Refresh requests"}
        </button>
      </div>

      {error && <p role="alert" className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 border border-[#045B01]/20 bg-[#045B01]/5 px-4 py-3 text-sm text-[#045B01]">{notice}</p>}

      <div className="mt-5 overflow-x-auto border border-[#470112]/10">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-[#470112] text-white">
            <tr>
              {["Member", "Chapter", "Account email", "Requested", "Review"].map(label => <th key={label} className="px-4 py-3 font-bold">{label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#470112]/10">
            {requests.map(request => (
              <tr key={request.request_id}>
                <td className="px-4 py-4 align-top">
                  <p className="font-bold text-[#470112]">{request.full_name}</p>
                  <p className="mt-1 text-xs text-[#241b1d]/55">{request.membership_number}</p>
                </td>
                <td className="px-4 py-4 align-top">{request.chapter_name}</td>
                <td className="px-4 py-4 align-top break-all">{request.requested_email}</td>
                <td className="px-4 py-4 align-top text-xs text-[#241b1d]/60">{formatRequestedAt(request.requested_at)}</td>
                <td className="px-4 py-4 align-top">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={!!busyId} onClick={() => void review(request, true)} className="bg-[#045B01] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                      {busyId === request.request_id ? "Saving…" : "Verify and approve"}
                    </button>
                    <button type="button" disabled={!!busyId} onClick={() => void review(request, false)} className="border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">
                      Decline
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && requests.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-[#241b1d]/50">No pending legacy member account requests.</td></tr>
            )}
            {loading && <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-[#241b1d]/50">Loading activation requests…</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">Approving links the verified Supabase account to the existing member record. It does not create a new person or membership and does not change the membership number.</p>
    </section>
  );
}
