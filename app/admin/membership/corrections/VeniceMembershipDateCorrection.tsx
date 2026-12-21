"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function VeniceMembershipDateCorrection() {
  const supabase = useMemo(() => createClient(), []);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function recordCorrection() {
    if (!confirmed || submitting) return;
    setSubmitting(true);
    setError("");
    setResult("");

    const { data, error: rpcError } = await supabase.rpc("correct_membership_effective_date", {
      p_membership_number: "SUB-2026-000001",
      p_enrollment_id: "db27c10f-cfc6-4051-b8f9-9607cd7ffeaf",
      p_expected_current_date: "2026-12-16",
      p_corrected_effective_date: "2026-10-09",
      p_reason: "Correction of historical membership commencement date; verified as October 9, 2026.",
    });

    setSubmitting(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setResult(typeof data === "string" ? data : "2026-10-09");
    setConfirmed(false);
  }

  return (
    <section className="mt-8 max-w-3xl border border-[#470112]/10 bg-white p-5 md:p-7">
      <p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#045B01]">Authorized correction</p>
      <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Venice Dawn D. Girasol</h2>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-[#241b1d]/55">Membership number</dt><dd className="mt-1 font-bold">SUB-2026-000001</dd></div>
        <div><dt className="text-[#241b1d]/55">Current recorded commencement date</dt><dd className="mt-1 font-bold">December 16, 2026</dd></div>
        <div><dt className="text-[#241b1d]/55">Correct commencement date</dt><dd className="mt-1 font-bold">October 9, 2026</dd></div>
        <div><dt className="text-[#241b1d]/55">Chapter assignment date (unchanged)</dt><dd className="mt-1 font-bold">December 16, 2026</dd></div>
      </dl>
      <p className="mt-5 text-sm leading-6 text-[#241b1d]/65">This action appends an official correction event. It does not edit the immutable enrollment record or chapter-assignment history. Supabase will verify your signed-in identity and National Executive President permissions.</p>
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {result && <p role="status" className="mt-5 border border-[#045B01]/20 bg-[#f5faf3] px-4 py-3 text-sm text-[#045B01]">Correction recorded. Effective membership date: <strong>{result}</strong>. Please complete the verification query in the SQL Editor.</p>}
      {!result && <div className="mt-6 border-t border-[#470112]/10 pt-5">
        <label className="flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} className="mt-1" />
          <span>I confirm that October 9, 2026 is Venice's verified membership commencement date, and that December 16, 2026 remains her chapter assignment date.</span>
        </label>
        <button type="button" onClick={() => void recordCorrection()} disabled={!confirmed || submitting} className="mt-5 bg-[#470112] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">
          {submitting ? "Recording correction…" : "Record official date correction"}
        </button>
      </div>}
    </section>
  );
}
