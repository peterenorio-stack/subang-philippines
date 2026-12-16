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

type TargetRow = {
  assignment_id: string;
  officer_name: string;
  position_title: string;
  scope_name: string;
  scope_type: string;
  starts_on: string;
  ends_on: string | null;
};

type DraftResult = {
  success: boolean;
  case_number: string;
  status: string;
  notice_issued: boolean;
  response_period_started: boolean;
  appointment_changed: boolean;
  permissions_revoked: boolean;
};

const statusOptions = [
  ["", "All cases"],
  ["draft", "Draft"],
  ["awaiting_response", "Awaiting response"],
  ["under_review", "Under review"],
  ["decided", "Decided"],
  ["withdrawn", "Withdrawn"],
  ["closed", "Closed"],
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
  const [targets, setTargets] = useState<TargetRow[]>([]);
  const [status, setStatus] = useState("");
  const [selectedAssignment, setSelectedAssignment] = useState("");
  const [grounds, setGrounds] = useState("");
  const [loading, setLoading] = useState(true);
  const [targetsLoading, setTargetsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [targetError, setTargetError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [withdrawingCaseId, setWithdrawingCaseId] = useState("");
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [withdrawalSubmitting, setWithdrawalSubmitting] = useState(false);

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

  const loadTargets = useCallback(async () => {
    setTargetsLoading(true);
    setTargetError("");
    const { data, error: rpcError } = await supabase.rpc("get_authorized_termination_targets");
    if (rpcError) {
      setTargetError(rpcError.message);
      setTargets([]);
    } else {
      const rows = (data ?? []) as TargetRow[];
      setTargets(rows);
      setSelectedAssignment(current =>
        rows.some(row => row.assignment_id === current) ? current : ""
      );
    }
    setTargetsLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadCases();
    void loadTargets();
  }, [loadCases, loadTargets]);

  const submitDraft = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedAssignment || !grounds.trim()) return;

    setSubmitting(true);
    setError("");
    setSuccessMessage("");

    const { data, error: rpcError } = await supabase.rpc("create_appointment_termination_draft", {
      p_assignment_id: selectedAssignment,
      p_grounds: grounds.trim(),
    });

    if (rpcError) {
      setError(rpcError.message);
    } else {
      const result = data as DraftResult;
      if (result?.success) {
        setSuccessMessage(
          "Draft " + result.case_number + " was created. No notice was issued, the response period has not started, the appointment remains unchanged, and access has not been revoked."
        );
        setGrounds("");
        setSelectedAssignment("");
        await Promise.all([loadCases(), loadTargets()]);
      } else {
        setError("The database did not confirm that the draft was created.");
      }
    }

    setSubmitting(false);
  };

  const withdrawDraft = async (event: React.FormEvent<HTMLFormElement>, caseId: string) => {
    event.preventDefault();
    if (!withdrawalReason.trim()) return;

    setWithdrawalSubmitting(true);
    setError("");
    setSuccessMessage("");

    const { data, error: rpcError } = await supabase.rpc("withdraw_appointment_termination_draft", {
      p_case_id: caseId,
      p_reason: withdrawalReason.trim(),
    });

    if (rpcError) {
      setError(rpcError.message);
    } else if ((data as { success?: boolean } | null)?.success) {
      const result = data as { case_number?: string };
      setSuccessMessage(
        "Draft " + (result.case_number ?? "") + " was withdrawn. The appointment and its permissions were not changed."
      );
      setWithdrawingCaseId("");
      setWithdrawalReason("");
      await Promise.all([loadCases(), loadTargets()]);
    } else {
      setError("The database did not confirm that the draft was withdrawn.");
    }

    setWithdrawalSubmitting(false);
  };

  const visibleCases = status ? cases.filter(item => item.case_status === status) : cases;

  return (
    <section className="mt-8">
      <div className="border border-[#470112]/10 bg-white p-5 sm:p-7">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-[#045B01]">Case initiation</p>
          <h2 className="mt-1 text-xl font-extrabold text-[#470112]">Open a termination case</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
            Only appointments you are currently authorized to act on are listed. Creating a draft does not issue a notice, start the response period, end the appointment, or revoke access.
          </p>
        </div>

        {targetError && (
          <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            Unable to load eligible appointments: {targetError}
          </p>
        )}

        <form onSubmit={submitDraft} className="mt-6 grid gap-5">
          <label className="block text-sm font-bold text-[#241b1d]">
            Appointment
            <select
              value={selectedAssignment}
              onChange={event => setSelectedAssignment(event.target.value)}
              disabled={targetsLoading || submitting || targets.length === 0}
              required
              className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal disabled:bg-[#faf7f2]"
            >
              <option value="">
                {targetsLoading ? "Loading authorized appointments…" : targets.length ? "Select an appointment" : "No eligible appointments available"}
              </option>
              {targets.map(target => (
                <option key={target.assignment_id} value={target.assignment_id}>
                  {target.officer_name} · {target.position_title} · {target.scope_name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-bold text-[#241b1d]">
            Grounds for proposed termination
            <textarea
              value={grounds}
              onChange={event => setGrounds(event.target.value)}
              required
              maxLength={10000}
              rows={6}
              disabled={submitting}
              placeholder="State the specific facts, circumstances, and grounds supporting the proposed termination. Be factual and sufficiently detailed."
              className="mt-2 block w-full resize-y border border-[#470112]/20 bg-white px-3 py-3 font-normal leading-6 outline-none focus:border-[#470112]"
            />
            <span className="mt-1 block text-right text-xs font-normal text-[#241b1d]/50">
              {grounds.length.toLocaleString()} / 10,000 characters
            </span>
          </label>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {successMessage && (
            <p role="status" className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
              {successMessage}
            </p>
          )}

          <div>
            <button
              type="submit"
              disabled={submitting || targetsLoading || !selectedAssignment || !grounds.trim()}
              className="bg-[#470112] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Creating draft…" : "Create termination case draft"}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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

      {error && !successMessage && (
        <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Unable to load or create an appointment termination case: {error}
        </p>
      )}

      <div className="mt-6 overflow-x-auto border border-[#470112]/10 bg-white">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-[#470112] text-white">
            <tr>
              {["Case", "Officer / position", "Organizational scope", "Initiated by", "Status", "Opened", "Action"].map(label => (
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
                <td className="px-4 py-4 align-top">
                  {item.case_status === "draft" && (
                    withdrawingCaseId === item.case_id ? (
                      <form onSubmit={event => void withdrawDraft(event, item.case_id)} className="min-w-64 space-y-2">
                        <label className="block text-xs font-bold text-[#241b1d]">
                          Reason for withdrawal
                          <textarea
                            value={withdrawalReason}
                            onChange={event => setWithdrawalReason(event.target.value)}
                            required
                            maxLength={2000}
                            rows={4}
                            disabled={withdrawalSubmitting}
                            placeholder="Explain why this draft is being withdrawn."
                            className="mt-1 block w-full border border-[#470112]/20 bg-white px-2 py-2 text-xs font-normal"
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="submit"
                            disabled={withdrawalSubmitting || !withdrawalReason.trim()}
                            className="bg-[#470112] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                          >
                            {withdrawalSubmitting ? "Withdrawing…" : "Confirm withdrawal"}
                          </button>
                          <button
                            type="button"
                            disabled={withdrawalSubmitting}
                            onClick={() => { setWithdrawingCaseId(""); setWithdrawalReason(""); }}
                            className="border border-[#470112]/20 px-3 py-2 text-xs font-bold text-[#470112]"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setWithdrawingCaseId(item.case_id); setWithdrawalReason(""); setError(""); }}
                        className="border border-[#470112]/20 px-3 py-2 text-xs font-bold text-[#470112] hover:bg-[#faf7f2]"
                      >
                        Withdraw draft
                      </button>
                    )
                  )}
                  {item.case_status !== "draft" && <span className="text-xs text-[#241b1d]/40">—</span>}
                </td>
              </tr>
            ))}
            {!loading && visibleCases.length === 0 && (
              <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">No appointment termination cases are available to display.</td></tr>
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
