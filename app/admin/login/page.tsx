"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError("Sign-in failed. Check your email and password, then try again.");
      return;
    }
    router.replace("/admin/chapters");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#faf7f2] px-5 py-16">
      <div className="mx-auto max-w-md">
        <Link href="/" className="text-sm font-extrabold text-[#470112]">← Subang Philippines</Link>
        <div className="mt-10 border border-[#470112]/10 bg-white p-8 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Subang Philippines</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#470112]">Staff sign in</h1>
          <p className="mt-3 text-sm leading-6 text-[#241b1d]/65">Sign in with your authorized Subang account to access organizational tools.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block text-sm font-bold text-[#241b1d]">
              Email address
              <input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal outline-none focus:border-[#00619F]" />
            </label>
            <label className="block text-sm font-bold text-[#241b1d]">
              Password
              <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal outline-none focus:border-[#00619F]" />
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button disabled={loading} className="w-full bg-[#470112] px-5 py-3 font-extrabold text-white transition hover:bg-[#00619F] disabled:opacity-60">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
        <p className="mt-5 text-center text-xs text-[#241b1d]/50">Access is controlled by your assigned Subang permissions.</p>
      </div>
    </main>
  );
}
