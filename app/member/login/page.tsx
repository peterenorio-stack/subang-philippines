"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function MemberLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      const normalizedEmail = email.trim().toLowerCase();
      const requestedNext = new URLSearchParams(window.location.search).get("next") || "/member";
      const nextPath = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/member";

      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/member/confirm?next=${encodeURIComponent(nextPath)}`,
          },
        });

        if (signUpError) throw signUpError;
        setMessage("Account registration started. Please check your email and follow the verification link before activating your membership.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (signInError) throw signInError;
        router.replace(nextPath);
        router.refresh();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not complete that request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf7f2] px-5 py-14">
      <div className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-extrabold text-[#470112]">← Subang Philippines</Link>
        <section className="mt-9 border border-[#470112]/10 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <img src="/assets/logo/subang-logo.png" alt="Subang Philippines" className="h-12 w-12 object-contain" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Subang Philippines</p>
              <p className="text-xs text-[#241b1d]/55">Member Portal</p>
            </div>
          </div>
          <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-[#470112]">
            {mode === "signin" ? "Member sign in" : "Create your portal account"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#241b1d]/65">
            Access your membership, digital ID, activities, and certificates through the Subang member portal.
          </p>
          <div className="mt-6 grid grid-cols-2 border border-[#470112]/15 p-1 text-sm font-bold">
            <button type="button" onClick={() => { setMode("signin"); setError(""); setMessage(""); }} className={mode === "signin" ? "bg-[#470112] px-3 py-2 text-white" : "px-3 py-2 text-[#470112]"}>Sign in</button>
            <button type="button" onClick={() => { setMode("signup"); setError(""); setMessage(""); }} className={mode === "signup" ? "bg-[#470112] px-3 py-2 text-white" : "px-3 py-2 text-[#470112]"}>Create account</button>
          </div>
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <label className="block text-sm font-bold text-[#241b1d]">
              Email address
              <input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal outline-none focus:border-[#00619F]" />
            </label>
            <label className="block text-sm font-bold text-[#241b1d]">
              Password
              <input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={event => setPassword(event.target.value)} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal outline-none focus:border-[#00619F]" />
              {mode === "signup" && <span className="mt-1 block text-xs font-normal text-[#241b1d]/55">Use at least 8 characters.</span>}
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {message && <p role="status" className="border border-[#045B01]/20 bg-[#045B01]/5 p-3 text-sm leading-6 text-[#045B01]">{message}</p>}
            <button disabled={loading} className="w-full bg-[#470112] px-5 py-3 font-extrabold text-white transition hover:bg-[#00619F] disabled:opacity-60">
              {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#241b1d]/65">
            Need to activate your membership? <Link href="/member/activate" className="font-bold text-[#00619F] underline">Continue here</Link>.
          </p>
        </section>
        <p className="mt-5 text-center text-xs text-[#241b1d]/50">You do not need a separate Supabase account. Sign in here on the Subang website.</p>
      </div>
    </main>
  );
}
