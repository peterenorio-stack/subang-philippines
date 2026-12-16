"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const ERRONEOUS_ASSIGNMENT_ID = "a1735b45-1dac-4c87-b072-72683f3fa2bc";
const PRESERVED_ASSIGNMENT_ID = "e8a36ead-c252-4ad7-a0e7-2e3b1470cb7b";
const CORRECTION_REASON =
  "Administrative correction: the Provincial Director appointment was selected in error. The intended appointment is Municipal Director of Subang - Municipality of Siquijor. The existing municipal appointment is preserved.";

type CorrectionResult = {
  success?: boolean;
  corrected_assignment_id?: string;
  new_status?: string;
  preserved_assignment_id?: string;
  preserved_status?: string;
  audit_action?: string;
};

export default function SiquijorAppointmentCorrection() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CorrectionResult | null>(null);

  async function executeCorrection() {
    const confirmed = window.confirm(
      "Confirm this one-time correction? The Provincial Director appointment will be marked revoked. The existing Municipal Director appointment will remain active and unchanged. This action will be recorded in the audit log."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc(
        "correct_erroneous_siquijor_appointment",
        {
          p_erroneous_assignment_id: ERRONEOUS_ASSIGNMENT_ID,
          p_preserved_assignment_id: PRESERVED_ASSIGNMENT_ID,
          p_reason: CORRECTION_REASON,
        }
      );

      if (rpcError) throw rpcError;
      if (!data || data.success !== true) {
        throw new Error("The correction did not return a successful confirmation.");
      }

      setResult(data as CorrectionResult);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The correction could not be completed. Please try again or contact the system administrator."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-[#470112]/15 bg-white p-6 shadow-sm">
      <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#8a5a00]">
        One-time administrative correction
      </p>
      <h2 className="mt-2 text-xl font-extrabold text-[#470112]">
        Siquijor municipal appointment
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#241b1d]/70">
        This protected action corrects the mistakenly selected provincial appointment.
        It does not create a new appointment or modify the existing municipal appointment.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-[#faf7f2] p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#7b2738]">
            Appointment to correct
          </p>
          <p className="mt-2 font-bold text-[#470112]">Provincial Director</p>
          <p className="mt-1 text-sm text-[#241b1d]/70">
            Subang - Province of Siquijor
          </p>
          <p className="mt-2 text-xs text-[#7b2738]">Will be marked revoked</p>
        </div>
        <div className="rounded-xl bg-[#f2f7f0] p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#045B01]">
            Appointment to preserve
          </p>
          <p className="mt-2 font-bold text-[#470112]">Municipal Director</p>
          <p className="mt-1 text-sm text-[#241b1d]/70">
            Subang - Municipality of Siquijor
          </p>
          <p className="mt-2 text-xs font-bold text-[#045B01]">
            Remains active and unchanged
          </p>
        </div>
      </div>

      <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-[#241b1d]/70">
        <li>Both appointment records and their dates are preserved.</li>
        <li>No municipal appointment permissions or grants are changed.</li>
        <li>The correction is restricted by the database to the National Executive President.</li>
        <li>An audit record will document the reason and both appointment records.</li>
      </ul>

      {error && (
        <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {result?.success ? (
        <div role="status" className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          <p className="font-bold">Correction completed successfully.</p>
          <p className="mt-1">Provincial appointment status: {result.new_status}</p>
          <p>Municipal appointment status: {result.preserved_status}</p>
          <p className="mt-1 text-xs">Audit action: {result.audit_action}</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={executeCorrection}
          disabled={loading}
          className="mt-6 rounded-xl bg-[#470112] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#65051c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Processing correction…" : "Confirm and execute correction"}
        </button>
      )}

      <p className="mt-3 text-xs leading-5 text-[#241b1d]/50">
        The database independently verifies your authenticated identity, authority,
        appointment details, and current record status before making any change.
      </p>
    </section>
  );
}
