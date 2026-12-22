"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Option = {
  option_type: "person" | "position" | "scope";
  id: string;
  label: string;
  scope_type: string | null;
  unit_type: string | null;
};

type Appointment = {
  assignment_id: string;
  officer_name: string;
  position_title: string;
  scope_name: string;
  scope_type: string;
  starts_on: string;
  ends_on: string | null;
  appointment_status: string;
};

function localDateInputValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function dateLabel(value: string | null) {
  if (!value) return "No end date";
  const date = new Date(value + "T00:00:00");
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-PH", { dateStyle: "medium", timeZone: "Asia/Manila" });
}

function pretty(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function NationalAppointmentsManager() {
  const supabase = useMemo(() => createClient(), []);
  const [options, setOptions] = useState<Option[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [personId, setPersonId] = useState("");
  const [positionId, setPositionId] = useState("");
  const [scopeId, setScopeId] = useState("");
  const [startsOn, setStartsOn] = useState(localDateInputValue());
  const [endsOn, setEndsOn] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const [optionsResult, registerResult] = await Promise.all([
      supabase.rpc("get_national_appointment_options"),
      supabase.rpc("get_national_appointments_register"),
    ]);
    if (optionsResult.error) {
      setError(optionsResult.error.message);
      setOptions([]);
    } else {
      setOptions((optionsResult.data ?? []) as Option[]);
    }
    if (registerResult.error) {
      setError(current => current || registerResult.error.message);
      setAppointments([]);
    } else {
      setAppointments((registerResult.data ?? []) as Appointment[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { void loadData(); }, [loadData]);

  const people = options.filter(option => option.option_type === "person");
  const positions = options.filter(option => option.option_type === "position");
  const scopes = options.filter(option => option.option_type === "scope");
  const selectedPosition = positions.find(option => option.id === positionId);
  const eligibleScopes = scopes.filter(scope => {
    if (!selectedPosition) return false;
    if (selectedPosition.scope_type === "national") return scope.unit_type === "national";
    if (selectedPosition.scope_type === "unit") {
      if (selectedPosition.label === "Vice President") {
        return scope.unit_type === "department" || scope.unit_type === "geographical_area";
      }
      return scope.unit_type === "department" || scope.unit_type === "geographical_area" || scope.unit_type === "office";
    }
    if (selectedPosition.scope_type === "program") return scope.unit_type === "program";
    return false;
  });

  async function submitAppointment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!personId || !positionId || !scopeId || !startsOn) return;
    if (startsOn < localDateInputValue()) {
      setError("A new appointment cannot have a start date in the past. Please choose today or a future date.");
      return;
    }
    const person = people.find(option => option.id === personId);
    const position = positions.find(option => option.id === positionId);
    const scope = scopes.find(option => option.id === scopeId);
    if (!person || !position || !scope) {
      setError("Please select a valid person, position, and organizational scope.");
      return;
    }
    const confirmed = window.confirm(
      "Confirm appointment?\n\nOfficer: " + person.label +
      "\nPosition: " + position.label +
      "\nScope: " + scope.label +
      "\nStart: " + startsOn +
      "\nEnd: " + (endsOn || "No end date") +
      "\n\nThe appointment will be recorded in the official register and audit log."
    );
    if (!confirmed) return;

    setSaving(true);
    setError("");
    setNotice("");
    const result = await supabase.rpc("appoint_officer", {
      p_person_id: personId,
      p_position_id: positionId,
      p_scope_unit_id: scopeId,
      p_starts_on: startsOn,
      p_ends_on: endsOn || null,
      p_appointment_note: note.trim() || null,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setNotice("Appointment recorded successfully. Its status follows the effective start date.");
    setPersonId("");
    setPositionId("");
    setScopeId("");
    setStartsOn(localDateInputValue());
    setEndsOn("");
    setNote("");
    await loadData();
  }

  return (
    <section className="mt-8">
      <div className="border border-[#470112]/10 bg-white p-5 sm:p-7">
        <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">National leadership</p>
        <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Create a national appointment</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
          Select an existing active person record, an eligible national position, and its organizational scope. The database independently verifies your authority and the appointment rules before saving.
        </p>

        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{notice}</p>}

        <form onSubmit={submitAppointment} className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
            Officer / member
            <select required value={personId} onChange={event => setPersonId(event.target.value)} disabled={loading || saving || people.length === 0} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal disabled:bg-[#faf7f2]">
              <option value="">{loading ? "Loading active people…" : people.length ? "Select an existing person" : "No active person records available"}</option>
              {people.map(person => <option key={person.id} value={person.id}>{person.label}</option>)}
            </select>
            <span className="mt-1 block text-xs font-normal text-[#241b1d]/50">This uses an existing people record. Do not create a duplicate for someone who already has a Subang record.</span>
          </label>

          <label className="block text-sm font-bold text-[#241b1d]">
            National position
            <select required value={positionId} onChange={event => { setPositionId(event.target.value); setScopeId(""); }} disabled={loading || saving || positions.length === 0} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal disabled:bg-[#faf7f2]">
              <option value="">Select a position</option>
              {positions.map(position => <option key={position.id} value={position.id}>{position.label}</option>)}
            </select>
          </label>

          <label className="block text-sm font-bold text-[#241b1d]">
            Organizational scope
            <select required value={scopeId} onChange={event => setScopeId(event.target.value)} disabled={loading || saving || !selectedPosition || eligibleScopes.length === 0} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal disabled:bg-[#faf7f2]">
              <option value="">{selectedPosition ? (eligibleScopes.length ? "Select an organizational scope" : "No eligible scopes available") : "Select a position first"}</option>
              {eligibleScopes.map(scope => <option key={scope.id} value={scope.id}>{scope.label} · {pretty(scope.unit_type ?? "")}</option>)}
            </select>
          </label>

          <label className="block text-sm font-bold text-[#241b1d]">
            Effective start date
            <input required type="date" min={localDateInputValue()} value={startsOn} onChange={event => setStartsOn(event.target.value)} disabled={saving} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
          </label>

          <label className="block text-sm font-bold text-[#241b1d]">
            End date (optional)
            <input type="date" min={startsOn} value={endsOn} onChange={event => setEndsOn(event.target.value)} disabled={saving} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
          </label>

          <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
            Appointment note (optional)
            <textarea value={note} onChange={event => setNote(event.target.value)} maxLength={2000} rows={4} disabled={saving} placeholder="Record the appointment reference or relevant administrative note." className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal leading-6" />
          </label>

          <div className="md:col-span-2">
            <button type="submit" disabled={saving || loading || !personId || !positionId || !scopeId || !startsOn || startsOn < localDateInputValue() || (endsOn !== "" && endsOn < startsOn)} className="bg-[#470112] px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
              {saving ? "Recording appointment…" : "Confirm and record appointment"}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-[#241b1d]/55">National, department, geographical-area, office, and program appointments</p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#470112]">National appointments register</h2>
        </div>
        <button type="button" onClick={() => void loadData()} disabled={loading} className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">{loading ? "Refreshing…" : "Refresh register"}</button>
      </div>

      <div className="mt-5 overflow-x-auto border border-[#470112]/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-[#470112] text-white">
            <tr>
              {["Officer", "Position", "Scope", "Effective", "End date", "Status"].map(label => <th key={label} className="px-4 py-3 font-bold">{label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#470112]/10">
            {appointments.map(item => (
              <tr key={item.assignment_id} className="hover:bg-[#faf7f2]">
                <td className="px-4 py-4 font-bold text-[#470112]">{item.officer_name}</td>
                <td className="px-4 py-4">{item.position_title}</td>
                <td className="px-4 py-4">{item.scope_name}<span className="mt-1 block text-xs text-[#241b1d]/50">{pretty(item.scope_type)}</span></td>
                <td className="px-4 py-4">{dateLabel(item.starts_on)}</td>
                <td className="px-4 py-4">{dateLabel(item.ends_on)}</td>
                <td className="px-4 py-4"><span className="rounded-full bg-[#f3eee8] px-2.5 py-1 text-xs font-semibold text-[#470112]">{pretty(item.appointment_status)}</span></td>
              </tr>
            ))}
            {!loading && appointments.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">No current national appointments are recorded.</td></tr>}
            {loading && <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">Loading national appointments…</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">This register does not include chapter appointments. Chapter appointments remain in their existing chapter-governance workflow.</p>
    </section>
  );
}
