"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ActivationInvitation = {
  invitation_id: string;
  membership_number: string;
  full_name: string;
  chapter_name: string;
  recipient_email: string;
  created_at: string;
  expires_at: string;
};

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
  const [invitations, setInvitations] = useState<ActivationInvitation[]>([]);
  const [membershipNumber, setMembershipNumber] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    const [requestResult, invitationResult] = await Promise.all([
      supabase.rpc("get_pending_member_account_activations"),
      supabase.rpc("get_pending_member_account_invitations"),
    ]);
    if (requestResult.error) {
      setError(requestResult.error.message);
      setRequests([]);
    } else {
      setRequests((requestResult.data ?? []) as ActivationRequest[]);
    }
    if (invitationResult.error) {
      setError(invitationResult.error.message);
      setInvitations([]);
    } else {
      setInvitations((invitationResult.data ?? []) as ActivationInvitation[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadRequests();
    void supabase.auth.getUser().then(({ data }) => setCurrentUserEmail((data.user?.email || "").toLowerCase()));
  }, [loadRequests, supabase]);

  async function sendInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSendingInvite(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/member/activation-invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ membershipNumber: membershipNumber.trim(), recipientEmail: recipientEmail.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send the invitation.");
      setNotice(`Invitation sent to ${result.recipientEmail}. The link expires after 72 hours and can only be used once by that email account.`);
      setMembershipNumber("");
      setRecipientEmail("");
      await loadRequests();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to send the invitation.");
    } finally {
      setSendingInvite(false);
    }
  }

  async function revokeInvitation(invitation: ActivationInvitation) {
    const confirmed = window.confirm(`Revoke the unused invitation sent to ${invitation.recipient_email} for ${invitation.membership_number}?`);
    if (!confirmed) return;
    setBusyId(invitation.invitation_id);
    setError("");
    setNotice("");
    const { error: rpcError } = await supabase.rpc("revoke_member_account_invitation", {
      p_invitation_id: invitation.invitation_id,
      p_reason: "Revoked by authorized HR/Membership officer.",
    });
    setBusyId("");
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setNotice(`The invitation for ${invitation.full_name} was revoked. The invitation link can no longer be used.`);
    await loadRequests();
  }

  async function withdrawOwnRequest(request: ActivationRequest) {
    const confirmed = window.confirm(`Withdraw the pending activation request submitted from ${request.requested_email}? The request history will be preserved.`);
    if (!confirmed) return;
    setBusyId(request.request_id);
    setError("");
    setNotice("");
    const { error: rpcError } = await supabase.rpc("cancel_my_member_account_activation_request");
    setBusyId("");
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setNotice("Your own pending activation request was withdrawn. Its audit history remains preserved.");
    await loadRequests();
  }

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
          <h2 className="mt-2 text-xl font-extrabold text-[#470112]">Member account activation</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-[#241b1d]/60">Issue a secure invitation to an existing legacy/direct member, or review a member-initiated request. The recipient must verify their own email account. HR accounts cannot submit member self-requests.</p>
        </div>
        <button type="button" onClick={() => void loadRequests()} disabled={loading} className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">
          {loading ? "Refreshing…" : "Refresh requests"}
        </button>
      </div>

      <form onSubmit={sendInvitation} className="mt-6 grid gap-4 border border-[#B28A3B]/35 bg-[#FBF7ED] p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block text-sm font-bold text-[#241b1d]">
          Existing membership number
          <input value={membershipNumber} onChange={event => setMembershipNumber(event.target.value)} required placeholder="SUB-2026-000027" className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal uppercase outline-none focus:border-[#00619F]" />
        </label>
        <label className="block text-sm font-bold text-[#241b1d]">
          Member's own email address
          <input type="email" value={recipientEmail} onChange={event => setRecipientEmail(event.target.value)} required placeholder="member@example.com" className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal outline-none focus:border-[#00619F]" />
        </label>
        <button type="submit" disabled={sendingInvite} className="bg-[#470112] px-5 py-3 text-sm font-extrabold text-white disabled:opacity-50">
          {sendingInvite ? "Sending…" : "Send invitation"}
        </button>
        <p className="text-xs leading-5 text-[#241b1d]/55 sm:col-span-3">The system checks the existing active membership, prevents inviting your own signed-in officer email, and sends a single-use link that expires after 72 hours. Reissuing an invitation invalidates the previous pending link.</p>
      </form>

      {error && <p role="alert" className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 border border-[#045B01]/20 bg-[#045B01]/5 px-4 py-3 text-sm text-[#045B01]">{notice}</p>}

      <div className="mt-7">
        <h3 className="font-extrabold text-[#470112]">Unclaimed invitations</h3>
        <p className="mt-1 text-xs text-[#241b1d]/55">These invitations have been emailed but have not yet been claimed. You can revoke an unused link at any time.</p>
        <div className="mt-3 overflow-x-auto border border-[#470112]/10">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-[#FBF7ED] text-[#470112]">
              <tr>{["Member", "Recipient email", "Expires", "Action"].map(label => <th key={label} className="px-4 py-3 font-bold">{label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#470112]/10">
              {invitations.map(invitation => (
                <tr key={invitation.invitation_id}>
                  <td className="px-4 py-3 align-top"><p className="font-bold">{invitation.full_name}</p><p className="text-xs text-[#241b1d]/55">{invitation.membership_number} · {invitation.chapter_name}</p></td>
                  <td className="px-4 py-3 align-top break-all">{invitation.recipient_email}</td>
                  <td className="px-4 py-3 align-top text-xs">{formatRequestedAt(invitation.expires_at)}</td>
                  <td className="px-4 py-3 align-top"><button type="button" disabled={!!busyId} onClick={() => void revokeInvitation(invitation)} className="border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">{busyId === invitation.invitation_id ? "Revoking…" : "Revoke invitation"}</button></td>
                </tr>
              ))}
              {!loading && invitations.length === 0 && <tr><td colSpan={4} className="px-4 py-5 text-center text-xs text-[#241b1d]/50">No unclaimed invitations.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-7">
        <h3 className="font-extrabold text-[#470112]">Pending member verification requests</h3>
        <p className="mt-1 text-xs text-[#241b1d]/55">An invitation appears here after its recipient has opened the link, signed in with the invited email, and submitted the claim.</p>
      </div>
      <div className="mt-4 overflow-x-auto border border-[#470112]/10">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-[#470112] text-white">
            <tr>
              {["Member", "Chapter", "Verified account email", "Requested", "Review"].map(label => <th key={label} className="px-4 py-3 font-bold">{label}</th>)}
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
                    {currentUserEmail && request.requested_email.toLowerCase() === currentUserEmail ? (
                      <button type="button" disabled={!!busyId} onClick={() => void withdrawOwnRequest(request)} className="border border-[#B28A3B]/50 px-3 py-2 text-xs font-bold text-[#7A571B] disabled:opacity-50">
                        {busyId === request.request_id ? "Saving…" : "Withdraw my request"}
                      </button>
                    ) : (
                      <>
                        <button type="button" disabled={!!busyId} onClick={() => void review(request, true)} className="bg-[#045B01] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                          {busyId === request.request_id ? "Saving…" : "Verify and approve"}
                        </button>
                        <button type="button" disabled={!!busyId} onClick={() => void review(request, false)} className="border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">
                          Decline
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!loading && requests.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-[#241b1d]/50">No pending member account requests.</td></tr>
            )}
            {loading && <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-[#241b1d]/50">Loading activation requests…</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">Approval links the verified Supabase account to the existing person record. It does not create a new person or membership and does not change the membership number.</p>
    </section>
  );
}
