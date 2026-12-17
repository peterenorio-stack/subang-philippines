"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function MemberActivationPage() {
  const [membershipNumber, setMembershipNumber] = useState("");
  const [mode, setMode] = useState<"application" | "legacy">("application");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in or create your portal account first, then return here to activate your membership.");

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
        setMessage("Your request has been submitted for HR/Membership verification. You will be able to access member features after it is approved.");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not complete activation. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf7f2] px-5 py-14">
      <div className="mx-auto max-w-xl">
        <Link href="/member/login" className="text-sm font-extrabold text-[#470112]">← Member Portal</Link>
        <section className="mt-9 border border-[#470112]/10 bg-white p-7 shadow-sm sm:p-9">
          <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Membership verification</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#470112]">Activate your member account</h1>
          <p className="mt-3 text-sm leading-6 text-[#241b1d]/65">Sign in to your Subang portal account first. Then choose the path that matches how your membership was recorded.</p>\n          <p className="mt-3 text-sm text-[#241b1d]/60">Not signed in yet? <Link href="/member/login" className="font-bold text-[#00619F] underline">Go to Member Portal sign in</Link>.</p>
          <div className="mt-7 space-y-3">
            <label className={`block cursor-pointer border p-4 ${mode === "application" ? "border-[#470112] bg-[#470112]/5" : "border-[#470112]/15"}`}>
              <input type="radio" name="activation-mode" checked={mode === "application"} onChange={() => setMode("application")} className="mr-2 accent-[#470112]" />
              <span className="font-bold text-[#470112]">I applied through the Subang membership application</span>
              <span className="mt-1 block pl-6 text-sm text-[#241b1d]/65">Your verified sign-in email must match the email address on your application.</span>
            </label>
            <label className={`block cursor-pointer border p-4 ${mode === "legacy" ? "border-[#470112] bg-[#470112]/5" : "border-[#470112]/15"}`}>
              <input type="radio" name="activation-mode" checked={mode === "legacy"} onChange={() => setMode("legacy")} className="mr-2 accent-[#470112]" />
              <span className="font-bold text-[#470112]">I am a legacy or directly enrolled member</span>
              <span className="mt-1 block pl-6 text-sm text-[#241b1d]/65">HR/Membership will verify your identity before linking your account.</span>
            </label>
          </div>
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <label className="block text-sm font-bold text-[#241b1d]">
              Official membership number
              <input value={membershipNumber} onChange={event => setMembershipNumber(event.target.value)} required placeholder="SUB-2026-000001" className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal uppercase outline-none focus:border-[#00619F]" />
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {message && <p role="status" className="border border-[#045B01]/20 bg-[#045B01]/5 p-3 text-sm leading-6 text-[#045B01]">{message}</p>}
            <button disabled={loading} className="w-full bg-[#470112] px-5 py-3 font-extrabold text-white transition hover:bg-[#00619F] disabled:opacity-60">
              {loading ? "Verifying…" : mode === "application" ? "Verify and activate account" : "Request HR/Membership verification"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
