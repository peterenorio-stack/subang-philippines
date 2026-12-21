"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  membership_id: string;
  membership_number: string;
  full_name: string | null;
  preferred_name: string | null;
  contact_email: string | null;
  phone_number: string | null;
  residential_address: string | null;
  permanent_address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  emergency_contact_relationship: string | null;
};

type RequestHistory = {
  request_id: string;
  proposed_changes: Record<string, string>;
  previous_values: Record<string, string | null>;
  member_reason: string;
  status: "pending" | "approved" | "rejected";
  submitted_at: string;
  reviewed_at: string | null;
  review_reason: string | null;
};

const fields: { key: keyof Profile; label: string; type?: string; multiline?: boolean }[] = [
  { key: "full_name", label: "Full / legal name" },
  { key: "preferred_name", label: "Preferred name" },
  { key: "contact_email", label: "Contact email", type: "email" },
  { key: "phone_number", label: "Phone number", type: "tel" },
  { key: "residential_address", label: "Residential address", multiline: true },
  { key: "permanent_address", label: "Permanent address", multiline: true },
  { key: "emergency_contact_name", label: "Emergency contact name" },
  { key: "emergency_contact_phone", label: "Emergency contact phone", type: "tel" },
  { key: "emergency_contact_relationship", label: "Emergency contact relationship" },
];

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });
}

function humanize(key: string) {
  return fields.find((field) => field.key === key)?.label ?? key;
}

export default function MemberProfileUpdates() {
  const supabase = useMemo(() => createClient(), []);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [history, setHistory] = useState<RequestHistory[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [profileResult, historyResult] = await Promise.all([
      supabase.rpc("get_my_member_profile"),
      supabase.rpc("get_my_member_profile_update_requests"),
    ]);
    if (profileResult.error) {
      setError(profileResult.error.message);
      setProfile(null);
    } else {
      const nextProfile = profileResult.data as Profile;
      setProfile(nextProfile);
      setValues(Object.fromEntries(fields.map((field) => [
        field.key,
        nextProfile?.[field.key] == null ? "" : String(nextProfile[field.key]),
      ])));
    }
    if (historyResult.error) {
      setError((current) => current || historyResult.error.message);
      setHistory([]);
    } else {
      setHistory((historyResult.data ?? []) as RequestHistory[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { void load(); }, [load]);

  const pending = history.some((item) => item.status === "pending");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    const changes: Record<string, string> = {};
    for (const field of fields) {
      const next = (values[field.key] ?? "").trim();
      const current = profile[field.key] == null ? "" : String(profile[field.key]);
      if (next !== current && next !== "") changes[field.key] = next;
    }
    if (Object.keys(changes).length === 0) {
      setError("No changes detected. Enter at least one different, non-empty value.");
      return;
    }
    if (reason.trim().length < 10) {
      setError("Please explain the requested correction in at least 10 characters.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    const { error: rpcError } = await supabase.rpc("submit_member_profile_update_request", {
      p_changes: changes,
      p_reason: reason.trim(),
    });
    setSaving(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setNotice("Your profile correction request has been submitted for HR/Membership review.");
    setReason("");
    await load();
  }

  return (
    <section className="mt-8 border border-[#00619F]/15 bg-white p-5 shadow-sm sm:p-7">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#00619F]">Member self-service</p>
        <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Request a profile correction</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
          Submit corrections to your current membership profile. Changes take effect only after an authorized HR/Membership reviewer approves them. Your original membership application remains unchanged.
        </p>
      </div>

      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-[#045B01]/20 bg-[#045B01]/5 px-4 py-3 text-sm text-[#045B01]">{notice}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-[#241b1d]/55">Loading your profile and request history…</p>
      ) : profile ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#470112]/10 bg-[#faf7f2] px-4 py-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">Membership number</p>
              <p className="mt-1 font-extrabold text-[#470112]">{profile.membership_number}</p>
            </div>
            {pending && <span className="border border-[#B28A3B]/40 bg-[#FBF7ED] px-3 py-1 text-xs font-bold text-[#76551D]">Pending request exists</span>}
          </div>

          {pending ? (
            <p className="mt-4 border border-[#B28A3B]/30 bg-[#FBF7ED] px-4 py-3 text-sm leading-6 text-[#6D542C]">
              You already have a pending request. Please wait for its review before submitting another one.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-6">
              <div className="grid gap-5 sm:grid-cols-2">
                {fields.map((field) => (
                  <label key={field.key} className={field.multiline ? "sm:col-span-2" : ""}>
                    <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#045B01]">{field.label}</span>
                    {field.multiline ? (
                      <textarea
                        value={values[field.key] ?? ""}
                        onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                        rows={3}
                        className="w-full border border-[#470112]/20 bg-white px-3 py-3 text-sm text-[#241b1d] outline-none focus:border-[#00619F]"
                      />
                    ) : (
                      <input
                        type={field.type ?? "text"}
                        value={values[field.key] ?? ""}
                        onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                        className="w-full border border-[#470112]/20 bg-white px-3 py-3 text-sm text-[#241b1d] outline-none focus:border-[#00619F]"
                      />
                    )}
                  </label>
                ))}
              </div>
              <p className="mt-4 text-xs leading-5 text-[#241b1d]/55">
                Leave a field unchanged if you do not want to update it. Fields cannot be cleared through this form; contact HR/Membership if a value must be removed. Your Supabase login email is not changed by a contact-email correction.
              </p>
              <label className="mt-5 block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#045B01]">Reason for the requested correction</span>
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  rows={3}
                  minLength={10}
                  maxLength={2000}
                  required
                  placeholder="Explain why these profile details need to be corrected."
                  className="w-full border border-[#470112]/20 bg-white px-3 py-3 text-sm text-[#241b1d] outline-none focus:border-[#00619F]"
                />
              </label>
              <button type="submit" disabled={saving} className="mt-5 bg-[#00619F] px-5 py-3 text-sm font-bold text-white hover:bg-[#004F80] disabled:opacity-50">
                {saving ? "Submitting…" : "Submit correction request"}
              </button>
            </form>
          )}
        </>
      ) : null}

      <div className="mt-9 border-t border-[#470112]/10 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-[#470112]">My correction requests</h3>
            <p className="mt-1 text-sm text-[#241b1d]/60">A record of your submitted requests and review decisions.</p>
          </div>
          <button type="button" onClick={() => void load()} disabled={loading} className="border border-[#470112]/20 px-3 py-2 text-xs font-bold text-[#470112] disabled:opacity-50">Refresh</button>
        </div>
        <div className="mt-4 space-y-3">
          {history.map((item) => (
            <article key={item.request_id} className="border border-[#470112]/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#241b1d]/55">Submitted {formatDate(item.submitted_at)}</span>
                <span className={item.status === "approved" ? "bg-[#045B01]/10 px-3 py-1 text-xs font-bold text-[#045B01]" : item.status === "rejected" ? "bg-red-50 px-3 py-1 text-xs font-bold text-red-700" : "bg-[#FBF7ED] px-3 py-1 text-xs font-bold text-[#76551D]"}>
                  {item.status.toUpperCase()}
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {Object.entries(item.proposed_changes ?? {}).map(([key, value]) => (
                  <div key={key} className="bg-[#faf7f2] p-3 text-sm">
                    <p className="text-xs font-bold text-[#045B01]">{humanize(key)}</p>
                    <p className="mt-1 break-words font-semibold text-[#470112]">{String(value)}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm text-[#241b1d]/70"><strong>Your reason:</strong> {item.member_reason}</p>
              {item.review_reason && <p className="mt-2 text-sm text-[#241b1d]/70"><strong>Review note:</strong> {item.review_reason}</p>}
              {item.reviewed_at && <p className="mt-2 text-xs text-[#241b1d]/50">Reviewed {formatDate(item.reviewed_at)}</p>}
            </article>
          ))}
          {!loading && history.length === 0 && <p className="border border-dashed border-[#470112]/20 px-4 py-6 text-center text-sm text-[#241b1d]/50">You have not submitted any profile correction requests.</p>}
        </div>
      </div>
    </section>
  );
}
