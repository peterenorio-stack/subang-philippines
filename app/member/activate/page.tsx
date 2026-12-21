"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function MemberActivationPage() {
  const supabase = useMemo(() => createClient(), []);
  const [membershipNumber, setMembershipNumber] = useState("");
  const [mode, setMode] = useState<"application" | "legacy">("application");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [inviteToken, setInviteToken] = useState("");
  const [hasPendingRequest, setHasPendingRequest] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setInviteToken(params.get("invite") || "");
    void supabase.auth.getUser().then(async ({ data }) => {
      setSignedIn(Boolean(data.user));
      setUserEmail(data.user?.email || "");
      if (data.user && !params.get("invite")) {
        const { data: status } = await supabase.rpc("get_my_member_account_status");
        setHasPendingRequest(status?.status === "pending_review");
      }
    });
  }, [supabase]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in or create your own portal account first.");
      if (!user.email) throw new Error("Your signed-in account does not have an email address.");

      const functionName = mode === "application"
        ? "activate_application_member_account"
        : "request_legacy_member_account_activation";

      const { data, error: rpcError } = await supabase.rpc(functionName, {
        p_membership_number: membershipNumber.trim(),
      });

      if (rpcError) throw rpcError;

      if (data?.status === "active") {
        setMessage("Your membership is verified and your account is now linked. You can continue to the Member Dashboard.");
      } else {
        setMessage("Your request has been submitted for HR/Membership verification. Your account will only be linked after approval.");
        setHasPendingRequest(data?.status === "pending_review");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not complete activation. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function cancelPendingRequest() {
    setError("");
    setMessage("");
    const confirmed = window.confirm("Cancel your pending activation request? Its history will be retained, and HR can issue a fresh invitation afterward.");
    if (!confirmed) return;
    setLoading(true);
    const { data, error: rpcError } = await supabase.rpc("cancel_my_member_account_activation_request");
    setLoading(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setHasPendingRequest(false);
    setMessage(data?.status === "cancelled"
      ? "Your pending request has been cancelled. Its audit history remains preserved."
      : "Your request could not be cancelled.");
  }

  async function acceptInvitation() {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sign in using the invited member's own account first.");
      if (!user.email) throw new Error("The signed-in account has no email address.");
      const { data, error: rpcError } = await supabase.rpc("claim_member_account_invitation", {
        p_token: inviteToken,
      });
      if (rpcError) throw rpcError;
      setMessage(data?.status === "pending_review"
        ? "Invitation accepted. Your verified email and membership claim have been submitted to HR/Membership for final identity verification."
        : data?.status === "expired"
          ? "This invitation has expired. Please contact HR/Membership for a new invitation."
          : "Your invitation was processed.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not accept this invitation.");
    } finally {
      setLoading(false);
    }
  }

  const loginNext = `/member/activate?invite=${encodeURIComponent(inviteToken)}`;
  const loginHref = inviteToken
    ? `/member/login?next=${encodeURIComponent(loginNext)}`
    : "/member/login";

  return (
    <main className="min-h-screen bg-[#faf7f2] px-5 py-14">
      <div className="mx-auto max-w-xl">
        <Link href="/member/login" className="text-sm font-extrabold text-[#470112]">← Member Portal</Link>
        <section className="mt-9 border border-[#470112]/10 bg-white p-7 shadow-sm sm:p-9">
          <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Membership verification</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#470112]">Activate your member account</h1>

          {inviteToken ? (
            <>
              <p className="mt-3 text-sm leading-6 text-[#241b1d]/65">This is a private Subang membership invitation. It can only be claimed by a verified account using the email address to which the invitation was sent.</p>
              {signedIn ? (
                <>
                  <div className="mt-5 border border-[#B28A3B]/35 bg-[#FBF7ED] p-4 text-sm">
                    <p className="font-bold text-[#470112]">Currently signed in as</p>
                    <p className="mt-1 break-all text-[#241b1d]/75">{userEmail}</p>
                    <p className="mt-2 text-xs leading-5 text-[#241b1d]/55">If this is not the member's own invited email address, sign out and sign in with the correct account. The server will reject an email mismatch.</p>
                  </div>
                  <button type="button" onClick={() => void acceptInvitation()} disabled={loading} className="mt-5 w-full bg-[#470112] px-5 py-3 font-extrabold text-white disabled:opacity-60">
                    {loading ? "Verifying invitation…" : "Accept invitation and submit for review"}
                  </button>
                  <button type="button" onClick={async () => { await supabase.auth.signOut(); window.location.assign(loginHref); }} disabled={loading} className="mt-3 w-full border border-[#470112]/20 px-5 py-3 text-sm font-bold text-[#470112] disabled:opacity-60">
                    Sign out and use a different email account
                  </button>
                </>
              ) : (
                <div className="mt-5 border border-[#B28A3B]/35 bg-[#FBF7ED] p-4">
                  <p className="text-sm leading-6 text-[#241b1d]/75">Sign in or create a portal account using the exact email address that received this invitation. If you create an account, verify that email first, then return through the invitation link.</p>
                  <Link href={loginHref} className="mt-4 inline-flex bg-[#470112] px-5 py-3 text-sm font-extrabold text-white">Continue to member sign in</Link>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="mt-3 text-sm leading-6 text-[#241b1d]/65">Use your own verified portal account. HR/Membership officers must issue an invitation for a member rather than use their officer account to submit a member self-request.</p>
              {signedIn ? (
                <div className="mt-4 border border-[#B28A3B]/35 bg-[#FBF7ED] p-3 text-sm">
                  <span className="font-bold text-[#470112]">Signed in account:</span> <span className="break-all">{userEmail}</span>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#241b1d]/60">Not signed in? <Link href={loginHref} className="font-bold text-[#00619F] underline">Sign in or create your member account</Link>.</p>
              )}
              <div className="mt-7 space-y-3">
                <label className={`block cursor-pointer border p-4 ${mode === "application" ? "border-[#470112] bg-[#470112]/5" : "border-[#470112]/15"}`}>
                  <input type="radio" name="activation-mode" checked={mode === "application"} onChange={() => setMode("application")} className="mr-2 accent-[#470112]" />
                  <span className="font-bold text-[#470112]">I applied through the Subang membership application</span>
                  <span className="mt-1 block pl-6 text-sm text-[#241b1d]/65">Your verified sign-in email must match the email address on your application.</span>
                </label>
                <label className={`block cursor-pointer border p-4 ${mode === "legacy" ? "border-[#470112] bg-[#470112]/5" : "border-[#470112]/15"}`}>
                  <input type="radio" name="activation-mode" checked={mode === "legacy"} onChange={() => setMode("legacy")} className="mr-2 accent-[#470112]" />
                  <span className="font-bold text-[#470112]">I am a legacy or directly enrolled member</span>
                  <span className="mt-1 block pl-6 text-sm text-[#241b1d]/65">HR/Membership will independently verify your identity before linking your account.</span>
                </label>
              </div>
              {hasPendingRequest && (
                <div className="mt-5 border border-[#B28A3B]/35 bg-[#FBF7ED] p-4">
                  <p className="text-sm font-bold text-[#470112]">You already have a pending activation request.</p>
                  <p className="mt-1 text-xs leading-5 text-[#241b1d]/60">If this request was submitted using the wrong account, you can cancel it here. Its audit history will be retained, and HR can then issue an invitation to the correct email.</p>
                  <button type="button" onClick={() => void cancelPendingRequest()} disabled={loading} className="mt-3 border border-[#470112]/25 px-4 py-2 text-xs font-bold text-[#470112] disabled:opacity-50">{loading ? "Please wait…" : "Cancel my pending request"}</button>
                </div>
              )}
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <label className="block text-sm font-bold text-[#241b1d]">
                  Official membership number
                  <input value={membershipNumber} onChange={event => setMembershipNumber(event.target.value)} required placeholder="SUB-2026-000001" className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal uppercase outline-none focus:border-[#00619F]" />
                </label>
                <button disabled={loading || !signedIn} className="w-full bg-[#470112] px-5 py-3 font-extrabold text-white transition hover:bg-[#00619F] disabled:opacity-60">
                  {loading ? "Verifying…" : mode === "application" ? "Verify and activate account" : "Request HR/Membership verification"}
                </button>
              </form>
            </>
          )}

          {error && <p role="alert" className="mt-5 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="mt-5 border border-[#045B01]/20 bg-[#045B01]/5 p-3 text-sm leading-6 text-[#045B01]">{message}</p>}
        </section>
      </div>
    </main>
  );
}
