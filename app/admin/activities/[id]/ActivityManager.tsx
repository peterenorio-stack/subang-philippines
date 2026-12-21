"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ActivityReports from "./ActivityReports";

type Activity = {
  id: string; title: string; activity_type: string | null; starts_on: string; ends_on: string;
  venue: string | null; organizing_unit_id: string; organizing_unit_name: string;
  status: "draft" | "published" | "ongoing" | "completed" | "cancelled"; is_historical: boolean;
  correction_window_open: boolean;
};
type Participant = {
  participant_id: string; participant_type: "member" | "applicant" | "non_member";
  display_name: string; membership_number: string | null; participation_role: string | null;
  participation_status: "pending" | "verified" | "rejected"; added_by_person_id: string;
  verified_by_person_id: string | null; verified_at: string | null; created_at: string;
};
type AuditEntry = { id: string; event_type: string; actor_name: string; event_details: Record<string, unknown> | null; occurred_at: string };
type Session = { session_id: string; session_name: string; starts_at: string; ends_at: string; created_by_person_id: string; created_at: string };
type Attendance = {
  attendance_id: string; session_id: string; session_name: string; participant_id: string;
  participant_name: string; attendance_status: "present" | "absent" | "excused";
  attendance_source: "manual" | "imported" | "qr"; checked_in_at: string | null;
  recorded_by_person_id: string; notes: string | null; created_at: string;
};

const statusLabels: Record<Activity["status"], string> = { draft: "Draft", published: "Published", ongoing: "Ongoing", completed: "Completed", cancelled: "Cancelled" };
const participantStatusLabels: Record<Participant["participation_status"], string> = { pending: "Pending verification", verified: "Verified", rejected: "Rejected" };
function formatDate(value: string) { return new Date(value + "T00:00:00").toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" }); }
function formatTimestamp(value: string) { return new Date(value).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }); }
function toPhilippineIso(value: string) { return new Date(value + (value.length === 16 ? ":00+08:00" : "+08:00")).toISOString(); }
function toManilaInput(value: string | null) { if (!value) return ""; const d = new Date(value); return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d).replace(" ", "T"); }

export default function ActivityManager({
  activity, initialParticipants, initialAudit, initialSessions, initialAttendance,
}: {
  activity: Activity; initialParticipants: Participant[]; initialAudit: AuditEntry[] | null;
  initialSessions: Session[]; initialAttendance: Attendance[];
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [participants, setParticipants] = useState(initialParticipants);
  const [sessions, setSessions] = useState(initialSessions);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [showAddForm, setShowAddForm] = useState(false);
  const [participantMode, setParticipantMode] = useState<"member" | "applicant" | "non_member">("non_member");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Array<Record<string, string>>>([]);
  const [searching, setSearching] = useState(false);
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [reopenReasons, setReopenReasons] = useState<Record<string, string>>({});
  const [correctionReasons, setCorrectionReasons] = useState<Record<string, string>>({});
  const [correctedRoles, setCorrectedRoles] = useState<Record<string, string>>({});
  const [sessionName, setSessionName] = useState("");
  const [sessionStarts, setSessionStarts] = useState("");
  const [sessionEnds, setSessionEnds] = useState("");
  const [attendanceDrafts, setAttendanceDrafts] = useState<Record<string, { status: "present" | "absent" | "excused"; checkedAt: string; notes: string }>>({});
  const [attendanceCorrectionDrafts, setAttendanceCorrectionDrafts] = useState<Record<string, { status: "present" | "absent" | "excused"; checkedAt: string; notes: string; reason: string }>>({});
  const [busyId, setBusyId] = useState("");
  const [busyAction, setBusyAction] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [correctionWindowOpen, setCorrectionWindowOpen] = useState(activity.correction_window_open);
  const [correctionWindowReason, setCorrectionWindowReason] = useState("");

  const canManageCompletedRecords = activity.status !== "cancelled" && (activity.status !== "completed" || correctionWindowOpen);
  const canAddParticipants = activity.status !== "cancelled" && canManageCompletedRecords;
  const canManageAttendance = activity.status !== "cancelled" && canManageCompletedRecords;
  const verifiedParticipants = participants.filter((p) => p.participation_status === "verified");

  async function refreshParticipants() {
    const { data, error: loadError } = await supabase.rpc("get_activity_participants", { p_activity_id: activity.id });
    if (loadError) { setError(loadError.message); return; }
    setParticipants((data ?? []) as Participant[]);
  }
  async function refreshAttendance() {
    const [{ data: sessionRows, error: sessionError }, { data: attendanceRows, error: attendanceError }] = await Promise.all([
      supabase.rpc("get_activity_attendance_sessions", { p_activity_id: activity.id }),
      supabase.rpc("get_activity_attendance", { p_activity_id: activity.id }),
    ]);
    if (sessionError || attendanceError) { setError(sessionError?.message || attendanceError?.message || "Attendance could not be refreshed."); return; }
    setSessions((sessionRows ?? []) as Session[]);
    setAttendance((attendanceRows ?? []) as Attendance[]);
  }
  async function searchExistingParticipants() {
    if (searchTerm.trim().length < 2) { setError("Enter at least two characters to search."); return; }
    setSearching(true); setError(""); setSearchResults([]);
    const rpcName = participantMode === "member" ? "search_activity_member_options" : "search_activity_applicant_options";
    const { data, error: searchError } = await supabase.rpc(rpcName, { p_activity_id: activity.id, p_search: searchTerm.trim() });
    setSearching(false);
    if (searchError) { setError(searchError.message); return; }
    setSearchResults((data ?? []) as Array<Record<string, string>>);
    if (!data?.length) setNotice("No matching eligible records were found.");
  }
  async function addExistingParticipant(recordId: string) {
    setBusyAction(true); setError(""); setNotice("");
    const rpcName = participantMode === "member" ? "add_activity_member_participant" : "add_activity_applicant_participant";
    const args = participantMode === "member"
      ? { p_activity_id: activity.id, p_membership_id: recordId, p_participation_role: role.trim() || null }
      : { p_activity_id: activity.id, p_application_id: recordId, p_participation_role: role.trim() || null };
    const { error: addError } = await supabase.rpc(rpcName, args);
    setBusyAction(false);
    if (addError) { setError(addError.message); return; }
    setSearchTerm(""); setSearchResults([]); setRole(""); setShowAddForm(false);
    setNotice("Participant record added and marked pending verification.");
    await refreshParticipants(); router.refresh();
  }
  async function addNonMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusyAction(true); setError(""); setNotice("");
    const { error: addError } = await supabase.rpc("add_activity_non_member_participant", {
      p_activity_id: activity.id, p_full_name: fullName.trim(), p_contact: contact.trim() || null, p_participation_role: role.trim() || null,
    });
    setBusyAction(false);
    if (addError) { setError(addError.message); return; }
    setFullName(""); setContact(""); setRole(""); setShowAddForm(false);
    setNotice("Participant record added and marked pending verification.");
    await refreshParticipants(); router.refresh();
  }
  async function decideParticipant(participantId: string, decision: "verified" | "rejected") {
    const reason = rejectionReasons[participantId]?.trim() ?? "";
    if (decision === "rejected" && !reason) { setError("A reason is required when rejecting a participation record."); return; }
    setBusyId(participantId); setError(""); setNotice("");
    const { error: decisionError } = await supabase.rpc("verify_activity_participant", {
      p_participant_id: participantId, p_decision: decision, p_rejection_reason: decision === "rejected" ? reason : null,
    });
    setBusyId("");
    if (decisionError) { setError(decisionError.message); return; }
    setNotice(decision === "verified" ? "Participation verified." : "Participation rejected with a recorded reason.");
    await refreshParticipants(); router.refresh();
  }
  async function reopenParticipant(participantId: string) {
    const reason = reopenReasons[participantId]?.trim() ?? "";
    if (!reason) { setError("A reason is required to reopen a rejected participation record."); return; }
    setBusyId(participantId); setError(""); setNotice("");
    const { error: actionError } = await supabase.rpc("reopen_activity_participant", { p_participant_id: participantId, p_reopening_reason: reason });
    setBusyId("");
    if (actionError) { setError(actionError.message); return; }
    setNotice("Participation reopened and returned to pending verification.");
    await refreshParticipants(); router.refresh();
  }
  async function correctParticipant(participant: Participant) {
    const reason = correctionReasons[participant.participant_id]?.trim() ?? "";
    if (!reason) { setError("A correction reason is required."); return; }
    setBusyId(participant.participant_id); setError(""); setNotice("");
    const result = await supabase.rpc("correct_activity_participant_role", {
      p_participant_id: participant.participant_id,
      p_new_role: correctedRoles[participant.participant_id] ?? participant.participation_role ?? "",
      p_correction_reason: reason,
    });
    setBusyId("");
    if (result.error) { setError(result.error.message); return; }
    setNotice("Participant details corrected. The change and reason were recorded in the audit history.");
    await refreshParticipants(); router.refresh();
  }
  async function createSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sessionStarts || !sessionEnds) { setError("Enter both session date and time values."); return; }
    setBusyAction(true); setError(""); setNotice("");
    const { error: createError } = await supabase.rpc("create_activity_attendance_session", {
      p_activity_id: activity.id, p_session_name: sessionName.trim(),
      p_starts_at: toPhilippineIso(sessionStarts), p_ends_at: toPhilippineIso(sessionEnds),
    });
    setBusyAction(false);
    if (createError) { setError(createError.message); return; }
    setSessionName(""); setSessionStarts(""); setSessionEnds("");
    setNotice("Attendance session created.");
    await refreshAttendance(); router.refresh();
  }
  function attendanceDraft(sessionId: string, participantId: string) {
    return attendanceDrafts[sessionId + ":" + participantId] ?? { status: "present" as const, checkedAt: "", notes: "" };
  }
  async function recordAttendance(session: Session, participant: Participant) {
    const key = session.session_id + ":" + participant.participant_id;
    const draft = attendanceDraft(key.split(":")[0], key.split(":").slice(1).join(":"));
    const existing = attendance.find((a) => a.session_id === session.session_id && a.participant_id === participant.participant_id);
    if (existing) { setError("An attendance record already exists for this participant in this session. Use the correction workflow when it is available."); return; }
    if (draft.status === "present" && !draft.checkedAt) { setError("A check-in time is required for a present participant."); return; }
    setBusyId(key); setError(""); setNotice("");
    const { error: recordError } = await supabase.rpc("record_activity_attendance", {
      p_session_id: session.session_id, p_participant_id: participant.participant_id,
      p_attendance_status: draft.status, p_attendance_source: "manual",
      p_checked_in_at: draft.status === "present" ? toPhilippineIso(draft.checkedAt) : null,
      p_notes: draft.notes.trim() || null,
    });
    setBusyId("");
    if (recordError) { setError(recordError.message); return; }
    setNotice("Attendance recorded.");
    await refreshAttendance(); router.refresh();
  }
  async function correctAttendanceRecord(record: Attendance) {
    const draft = attendanceCorrectionDrafts[record.attendance_id] ?? {
      status: record.attendance_status, checkedAt: toManilaInput(record.checked_in_at),
      notes: record.notes ?? "", reason: "",
    };
    if (!draft.reason.trim()) { setError("A correction reason is required."); return; }
    if (draft.status === "present" && !draft.checkedAt) { setError("A check-in time is required for a present attendance correction."); return; }
    setBusyId(record.attendance_id); setError(""); setNotice("");
    const { error: correctionError } = await supabase.rpc("correct_activity_attendance", {
      p_attendance_id: record.attendance_id, p_attendance_status: draft.status,
      p_attendance_source: record.attendance_source,
      p_checked_in_at: draft.status === "present" ? toPhilippineIso(draft.checkedAt) : null,
      p_notes: draft.notes.trim() || null, p_correction_reason: draft.reason.trim(),
    });
    setBusyId("");
    if (correctionError) { setError(correctionError.message); return; }
    setNotice("Attendance corrected. The previous and updated values and reason were recorded in the audit history.");
    await refreshAttendance(); router.refresh();
  }
  async function changeCorrectionWindow(open: boolean) {
    const reason = correctionWindowReason.trim();
    if (!reason) { setError("A written reason is required."); return; }
    setBusyAction(true); setError(""); setNotice("");
    const rpcName = open ? "open_activity_correction_window" : "close_activity_correction_window";
    const { error: windowError } = await supabase.rpc(rpcName, {
      p_activity_id: activity.id,
      p_reason: reason,
    });
    setBusyAction(false);
    if (windowError) { setError(windowError.message); return; }
    setCorrectionWindowOpen(open);
    setCorrectionWindowReason("");
    setShowAddForm(false);
    setNotice(open
      ? "Correction window opened. Changes remain subject to the existing verification and audit rules."
      : "Correction window closed. The completed activity is locked again.");
    router.refresh();
  }

  async function changeStatus(nextStatus: "published" | "ongoing" | "completed" | "cancelled") {
    const confirmation = nextStatus === "cancelled" ? window.confirm("Cancel this activity? This action will be recorded in the audit history.") : true;
    if (!confirmation) return;
    setBusyAction(true); setError(""); setNotice("");
    const { error: statusError } = await supabase.rpc("set_activity_status", { p_activity_id: activity.id, p_new_status: nextStatus });
    setBusyAction(false);
    if (statusError) { setError(statusError.message); return; }
    setNotice("Activity status updated."); router.refresh();
  }

  const actions = activity.status === "draft"
    ? [{ value: "published" as const, label: "Publish activity" }, ...(activity.is_historical ? [{ value: "completed" as const, label: "Mark completed" }] : []), { value: "cancelled" as const, label: "Cancel activity" }]
    : activity.status === "published"
      ? [{ value: "ongoing" as const, label: "Mark ongoing" }, { value: "completed" as const, label: "Mark completed" }, { value: "cancelled" as const, label: "Cancel activity" }]
      : activity.status === "ongoing" ? [{ value: "completed" as const, label: "Mark completed" }, { value: "cancelled" as const, label: "Cancel activity" }] : [];
  const pendingCount = participants.filter((p) => p.participation_status === "pending").length;
  const verifiedCount = verifiedParticipants.length;

  return (
    <div className="mt-8 space-y-8">
      {(error || notice) && <div role={error ? "alert" : "status"} className={error ? "border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" : "border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"}>{error || notice}</div>}
      <section className="border border-[#470112]/10 bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Official activity record</p><h2 className="mt-2 text-2xl font-extrabold text-[#470112]">{activity.title}</h2><p className="mt-2 text-sm text-[#241b1d]/60">{activity.organizing_unit_name} · {activity.activity_type || "Activity"}</p></div>
          <span className="border border-[#470112]/15 bg-[#faf7f2] px-3 py-1.5 text-xs font-bold text-[#470112]">{statusLabels[activity.status]}{activity.is_historical ? " · Historical" : ""}</span>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div><p className="text-xs font-bold uppercase tracking-wide text-[#241b1d]/45">Activity dates</p><p className="mt-1 text-sm font-semibold">{formatDate(activity.starts_on)}{activity.ends_on !== activity.starts_on ? " – " + formatDate(activity.ends_on) : ""}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wide text-[#241b1d]/45">Venue</p><p className="mt-1 text-sm font-semibold">{activity.venue || "Not specified"}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wide text-[#241b1d]/45">Participation</p><p className="mt-1 text-sm font-semibold">{participants.length} records · {verifiedCount} verified · {pendingCount} pending</p></div>
        </div>
        {actions.length > 0 && <div className="mt-7 flex flex-wrap gap-3 border-t border-[#470112]/10 pt-5">{actions.map((action) => <button key={action.value} type="button" disabled={busyAction} onClick={() => changeStatus(action.value)} className={action.value === "cancelled" ? "border border-red-200 px-4 py-2.5 text-sm font-bold text-red-800 disabled:opacity-50" : "bg-[#470112] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"}>{busyAction ? "Please wait…" : action.label}</button>)}</div>}
        {activity.status === "completed" && <div className="mt-7 border-t border-[#470112]/10 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#470112]">Correction window</span>
            <span className={correctionWindowOpen ? "border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900" : "border border-[#470112]/15 bg-[#faf7f2] px-2.5 py-1 text-xs font-bold text-[#470112]"}>
              {correctionWindowOpen ? "Open" : "Closed · Read-only"}
            </span>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-[#241b1d]/60">
            {correctionWindowOpen
              ? "Authorized corrections and historical additions are temporarily permitted. Each change remains subject to its normal verification and audit requirements."
              : "This completed activity is protected. Its participants, attendance, and details cannot be changed until an authorized executive opens a correction window."}
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="min-w-[260px] flex-1 text-xs font-bold text-[#241b1d]/70">
              {correctionWindowOpen ? "Reason for closing" : "Reason for opening"}
              <input value={correctionWindowReason} onChange={(event) => setCorrectionWindowReason(event.target.value)} maxLength={1000} className="mt-1.5 w-full border border-[#470112]/20 bg-white px-3 py-2.5 text-sm font-normal" placeholder="Write the reason for this action" />
            </label>
            <button type="button" disabled={busyAction || !correctionWindowReason.trim()} onClick={() => changeCorrectionWindow(!correctionWindowOpen)} className="bg-[#470112] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
              {busyAction ? "Please wait…" : correctionWindowOpen ? "Close correction window" : "Open correction window"}
            </button>
          </div>
        </div>}
      </section>

      <ActivityReports activity={activity} participants={participants} sessions={sessions} attendance={attendance} />

      <section className="border border-[#470112]/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#470112]/10 p-6"><div><h2 className="text-xl font-extrabold text-[#470112]">Participation registry</h2><p className="mt-1 text-sm text-[#241b1d]/55">Members, membership applicants, and non-member participants are recorded separately.</p></div>{canAddParticipants && <button type="button" onClick={() => { setShowAddForm((value) => !value); setError(""); }} className="bg-[#470112] px-4 py-2.5 text-sm font-bold text-white">{showAddForm ? "Close form" : "+ Add participant"}</button>}</div>
        {showAddForm && <div className="border-b border-[#470112]/10 bg-[#faf7f2] p-6">
          <div className="mb-5 flex flex-wrap gap-2">{([["member","Existing member"],["applicant","Membership applicant"],["non_member","Non-member volunteer"]] as const).map(([mode,label]) => <button key={mode} type="button" onClick={() => { setParticipantMode(mode); setSearchResults([]); setSearchTerm(""); setError(""); setNotice(""); }} className={participantMode===mode ? "bg-[#470112] px-4 py-2 text-sm font-bold text-white" : "border border-[#470112]/20 bg-white px-4 py-2 text-sm font-bold text-[#470112]"}>{label}</button>)}</div>
          {participantMode === "non_member" ? <form onSubmit={addNonMember} className="grid gap-4 md:grid-cols-3">
            <label className="text-sm font-bold text-[#241b1d]">Full name<input required maxLength={200} value={fullName} onChange={(e)=>setFullName(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="Participant's full name" /></label>
            <label className="text-sm font-bold text-[#241b1d]">Contact <span className="font-normal text-[#241b1d]/50">(optional)</span><input maxLength={240} value={contact} onChange={(e)=>setContact(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="Email or phone, if needed" /></label>
            <label className="text-sm font-bold text-[#241b1d]">Participation role <span className="font-normal text-[#241b1d]/50">(optional)</span><input maxLength={120} value={role} onChange={(e)=>setRole(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="e.g. Volunteer" /></label>
            <div className="md:col-span-3"><button disabled={busyAction} className="bg-[#470112] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busyAction ? "Adding…" : "Add non-member"}</button></div>
          </form> : <div className="space-y-4">
            <label className="block text-sm font-bold text-[#241b1d]">Search {participantMode === "member" ? "members by name or membership number" : "applicants by name"}<div className="mt-2 flex flex-wrap gap-2"><input value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter"){e.preventDefault();void searchExistingParticipants();}}} className="min-w-[240px] flex-1 border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder={participantMode==="member" ? "Name or SUB-YYYY-000001" : "Applicant name"} /><button type="button" disabled={searching} onClick={searchExistingParticipants} className="bg-[#470112] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{searching ? "Searching…" : "Search"}</button></div></label>
            <label className="block max-w-md text-sm font-bold text-[#241b1d]">Participation role <span className="font-normal text-[#241b1d]/50">(optional)</span><input maxLength={120} value={role} onChange={(e)=>setRole(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="e.g. Volunteer" /></label>
            {searchResults.length>0 && <ul className="divide-y divide-[#470112]/10 border border-[#470112]/10 bg-white">{searchResults.map(record => { const id = participantMode==="member" ? record.membership_id : record.application_id; return <li key={id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-bold text-[#470112]">{record.display_name}</p><p className="mt-1 text-xs text-[#241b1d]/55">{participantMode==="member" ? [record.membership_number,record.chapter_name,record.membership_status].filter(Boolean).join(" · ") : [record.application_status,record.chapter_name].filter(Boolean).join(" · ")}</p></div><button type="button" disabled={busyAction} onClick={()=>addExistingParticipant(id)} className="bg-[#045B01] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busyAction ? "Adding…" : "Add to activity"}</button></li>; })}</ul>}
            <p className="text-xs text-[#241b1d]/55">Existing records are linked directly. No new membership, applicant, or person record is created.</p>
          </div>}
        </div>}
        {participants.length === 0 ? <p className="p-8 text-center text-sm text-[#241b1d]/55">No participants have been registered for this activity.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-[#faf7f2] text-[#470112]"><tr>{["Participant","Record type","Role","Verification","Actions"].map((label)=><th key={label} className="px-5 py-3 font-bold">{label}</th>)}</tr></thead><tbody className="divide-y divide-[#470112]/10">{participants.map((p)=><tr key={p.participant_id}>
          <td className="px-5 py-4"><p className="font-bold text-[#470112]">{p.display_name}</p>{p.membership_number && <p className="mt-1 text-xs text-[#241b1d]/50">{p.membership_number}</p>}</td><td className="px-5 py-4 capitalize">{p.participant_type.replace("_"," ")}</td><td className="px-5 py-4">{p.participation_role || "Not specified"}</td><td className="px-5 py-4"><span className="font-semibold">{participantStatusLabels[p.participation_status]}</span>{p.verified_at && <p className="mt-1 text-xs text-[#241b1d]/50">{formatTimestamp(p.verified_at)}</p>}</td>
          <td className="px-5 py-4"><div className="flex min-w-[250px] flex-col gap-2">
            {canManageCompletedRecords && p.participation_status === "pending" && <><button type="button" disabled={busyId===p.participant_id} onClick={()=>decideParticipant(p.participant_id,"verified")} className="w-fit bg-[#045B01] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Verify</button><input value={rejectionReasons[p.participant_id]||""} onChange={(e)=>setRejectionReasons((v)=>({...v,[p.participant_id]:e.target.value}))} placeholder="Reason required to reject" className="border border-[#470112]/15 px-2 py-2 text-xs" /><button type="button" disabled={busyId===p.participant_id} onClick={()=>decideParticipant(p.participant_id,"rejected")} className="w-fit border border-red-200 px-3 py-2 text-xs font-bold text-red-800">Reject</button></>}
            {canManageCompletedRecords && p.participation_status === "rejected" && <><input value={reopenReasons[p.participant_id]||""} onChange={(e)=>setReopenReasons((v)=>({...v,[p.participant_id]:e.target.value}))} placeholder="Reason required to reopen" className="border border-[#470112]/15 px-2 py-2 text-xs" /><button type="button" disabled={busyId===p.participant_id} onClick={()=>reopenParticipant(p.participant_id)} className="w-fit border border-[#470112]/20 px-3 py-2 text-xs font-bold text-[#470112]">Reopen for review</button></>}
            {canManageCompletedRecords && <details className="border-t border-[#470112]/10 pt-2"><summary className="cursor-pointer text-xs font-bold text-[#00619F]">Correct participant details</summary>
              <label className="mt-2 block text-xs">Participation role<input value={correctedRoles[p.participant_id] ?? p.participation_role ?? ""} onChange={(e)=>setCorrectedRoles((v)=>({...v,[p.participant_id]:e.target.value}))} className="mt-1 w-full border px-2 py-2" /></label>
              <label className="mt-2 block text-xs">Correction reason<input value={correctionReasons[p.participant_id]||""} onChange={(e)=>setCorrectionReasons((v)=>({...v,[p.participant_id]:e.target.value}))} className="mt-1 w-full border px-2 py-2" placeholder="Required for audit history" /></label><button type="button" disabled={busyId===p.participant_id} onClick={()=>correctParticipant(p)} className="mt-2 bg-[#470112] px-3 py-2 text-xs font-bold text-white">Save correction</button>
            </details>}
          </div></td></tr>)}</tbody></table></div>}
      </section>

      <section className="border border-[#470112]/10 bg-white">
        <div className="border-b border-[#470112]/10 p-6"><h2 className="text-xl font-extrabold text-[#470112]">Attendance management</h2><p className="mt-1 text-sm text-[#241b1d]/55">Attendance is recorded separately for each session and only for verified participants.</p></div>
        {canManageAttendance && <form onSubmit={createSession} className="grid gap-4 border-b border-[#470112]/10 bg-[#faf7f2] p-6 md:grid-cols-3">
          <label className="text-sm font-bold">Session name<input required maxLength={160} value={sessionName} onChange={(e)=>setSessionName(e.target.value)} placeholder="e.g. Morning session" className="mt-2 w-full border bg-white px-3 py-2.5 font-normal" /></label>
          <label className="text-sm font-bold">Starts (Philippine time)<input required type="datetime-local" value={sessionStarts} onChange={(e)=>setSessionStarts(e.target.value)} className="mt-2 w-full border bg-white px-3 py-2.5 font-normal" /></label>
          <label className="text-sm font-bold">Ends (Philippine time)<input required type="datetime-local" value={sessionEnds} onChange={(e)=>setSessionEnds(e.target.value)} className="mt-2 w-full border bg-white px-3 py-2.5 font-normal" /></label>
          <div className="md:col-span-3"><button disabled={busyAction} className="bg-[#470112] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busyAction ? "Creating…" : "Create attendance session"}</button></div>
        </form>}
        {sessions.length===0 ? <p className="p-6 text-sm text-[#241b1d]/55">No attendance sessions have been created.</p> : <div className="space-y-6 p-6">{sessions.map((session)=><div key={session.session_id} className="border border-[#470112]/10">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#faf7f2] p-4"><div><h3 className="font-bold text-[#470112]">{session.session_name}</h3><p className="mt-1 text-xs text-[#241b1d]/60">{formatTimestamp(session.starts_at)} to {formatTimestamp(session.ends_at)}</p></div>{canManageAttendance && !activity.is_historical && (activity.status === "published" || activity.status === "ongoing") && <Link href={`/admin/activities/${activity.id}/attendance/${session.session_id}/scan`} className="bg-[#470112] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5a0a20]">Open QR scanner</Link>}</div>
          {verifiedParticipants.length===0 ? <p className="p-4 text-sm text-[#241b1d]/55">Verified participants will appear here when available.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead><tr className="border-b text-xs text-[#241b1d]/60"><th className="p-3">Verified participant</th><th className="p-3">Attendance</th><th className="p-3">Check-in time (Philippine time)</th><th className="p-3">Notes</th><th className="p-3">Action</th></tr></thead><tbody className="divide-y">{verifiedParticipants.map((p)=>{const existing=attendance.find((a)=>a.session_id===session.session_id&&a.participant_id===p.participant_id);const draft=attendanceDraft(session.session_id,p.participant_id);const key=session.session_id+":"+p.participant_id;return <tr key={p.participant_id}><td className="p-3"><p className="font-semibold">{p.display_name}</p><p className="text-xs text-[#241b1d]/50">{p.membership_number||p.participant_type.replace("_"," ")}</p></td><td className="p-3">{existing ? <span className="font-semibold capitalize">{existing.attendance_status} · {existing.attendance_source}</span> : canManageCompletedRecords ? <select value={draft.status} onChange={(e)=>setAttendanceDrafts((v)=>({...v,[key]:{...draft,status:e.target.value as "present"|"absent"|"excused"}}))} className="border px-2 py-2"><option value="present">Present</option><option value="absent">Absent</option><option value="excused">Excused</option></select> : <span className="text-xs text-[#241b1d]/50">Not recorded · read-only</span>}</td><td className="p-3">{existing ? (existing.checked_in_at ? formatTimestamp(existing.checked_in_at) : "—") : canManageCompletedRecords ? <input type="datetime-local" disabled={draft.status!=="present"} value={draft.checkedAt} onChange={(e)=>setAttendanceDrafts((v)=>({...v,[key]:{...draft,checkedAt:e.target.value}}))} className="border px-2 py-2" /> : "—"}</td><td className="p-3">{existing ? (existing.notes||"—") : canManageCompletedRecords ? <input value={draft.notes} onChange={(e)=>setAttendanceDrafts((v)=>({...v,[key]:{...draft,notes:e.target.value}}))} className="w-40 border px-2 py-2" placeholder="Optional" /> : "—"}</td><td className="p-3">{existing ? (canManageCompletedRecords ? <details className="min-w-[190px]"><summary className="cursor-pointer text-xs font-bold text-[#00619F]">Correct record</summary>{(() => { const draft = attendanceCorrectionDrafts[existing.attendance_id] ?? { status: existing.attendance_status, checkedAt: toManilaInput(existing.checked_in_at), notes: existing.notes ?? "", reason: "" }; return <div className="mt-2 space-y-2"><select value={draft.status} onChange={(e)=>setAttendanceCorrectionDrafts((v)=>({...v,[existing.attendance_id]:{...draft,status:e.target.value as "present"|"absent"|"excused"}}))} className="w-full border px-2 py-2 text-xs"><option value="present">Present</option><option value="absent">Absent</option><option value="excused">Excused</option></select><input type="datetime-local" disabled={draft.status!=="present"} value={draft.checkedAt} onChange={(e)=>setAttendanceCorrectionDrafts((v)=>({...v,[existing.attendance_id]:{...draft,checkedAt:e.target.value}}))} className="w-full border px-2 py-2 text-xs" /><input value={draft.notes} onChange={(e)=>setAttendanceCorrectionDrafts((v)=>({...v,[existing.attendance_id]:{...draft,notes:e.target.value}}))} className="w-full border px-2 py-2 text-xs" placeholder="Notes (optional)" /><input required value={draft.reason} onChange={(e)=>setAttendanceCorrectionDrafts((v)=>({...v,[existing.attendance_id]:{...draft,reason:e.target.value}}))} className="w-full border px-2 py-2 text-xs" placeholder="Correction reason (required)" /><button type="button" disabled={busyId===existing.attendance_id} onClick={()=>correctAttendanceRecord(existing)} className="bg-[#470112] px-3 py-2 text-xs font-bold text-white">Save correction</button></div>; })()}<p className="mt-1 text-xs text-[#241b1d]/50">Recorded {formatTimestamp(existing.created_at)}</p></details> : <span className="text-xs text-[#241b1d]/50">Read-only</span>) : (canManageCompletedRecords ? <button type="button" disabled={busyId===key} onClick={()=>recordAttendance(session,p)} className="bg-[#045B01] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busyId===key ? "Saving…" : "Record"}</button> : <span className="text-xs text-[#241b1d]/50">Read-only</span>)}</td></tr>;})}</tbody></table></div>}
        </div>)}</div>}
        <div className="border-t border-[#470112]/10 px-6 py-4"><p className="text-xs text-[#241b1d]/55">Attendance entries cannot be duplicated within the same session. Check-in times must fall within the session window. QR check-in is for current activities; imported records are reserved for historical activity encoding.</p></div>
      </section>

      {initialAudit && <section className="border border-[#470112]/10 bg-white"><div className="border-b border-[#470112]/10 p-6"><h2 className="text-xl font-extrabold text-[#470112]">Activity audit history</h2><p className="mt-1 text-sm text-[#241b1d]/55">A chronological record of important activity and participation changes.</p></div>{initialAudit.length===0 ? <p className="p-6 text-sm text-[#241b1d]/55">No audit entries are available.</p> : <ol className="divide-y divide-[#470112]/10">{initialAudit.map((entry)=><li key={entry.id} className="p-5"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-bold text-[#470112]">{entry.event_type.replaceAll("."," ").replaceAll("_"," ")}</p><time className="text-xs text-[#241b1d]/50">{formatTimestamp(entry.occurred_at)}</time></div><p className="mt-1 text-xs text-[#241b1d]/60">Recorded by {entry.actor_name}</p>{entry.event_details && (entry.event_type === "attendance.recorded" ? <div className="mt-3 grid gap-2 border border-[#045B01]/15 bg-[#F4FAF2] p-3 text-xs text-[#241b1d]/75 sm:grid-cols-2"><p><span className="font-bold">Membership number:</span> {String(entry.event_details.membership_number ?? "Not supplied")}</p><p><span className="font-bold">Attendance:</span> {String(entry.event_details.attendance_status ?? "Not supplied")}</p><p><span className="font-bold">Source:</span> {String(entry.event_details.attendance_source ?? "Not supplied")}</p><p><span className="font-bold">Method:</span> {String(entry.event_details.check_in_method ?? "Not supplied")}</p><p className="sm:col-span-2"><span className="font-bold">Check-in time:</span> {entry.event_details.checked_in_at ? formatTimestamp(String(entry.event_details.checked_in_at)) : "Not supplied"}</p></div> : <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words bg-[#faf7f2] p-3 text-xs text-[#241b1d]/70">{JSON.stringify(entry.event_details,null,2)}</pre>)}</li>)}</ol>}</section>}
    </div>
  );
}
