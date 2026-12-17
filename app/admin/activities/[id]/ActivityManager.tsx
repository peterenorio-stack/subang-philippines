"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Activity = {
  id: string;
  title: string;
  activity_type: string | null;
  starts_on: string;
  ends_on: string;
  venue: string | null;
  organizing_unit_id: string;
  organizing_unit_name: string;
  status: "draft" | "published" | "ongoing" | "completed" | "cancelled";
  is_historical: boolean;
};

type Participant = {
  participant_id: string;
  participant_type: "member" | "applicant" | "non_member";
  display_name: string;
  membership_number: string | null;
  participation_role: string | null;
  participation_status: "pending" | "verified" | "rejected";
  added_by_person_id: string;
  verified_by_person_id: string | null;
  verified_at: string | null;
  created_at: string;
};

type AuditEntry = {
  id: string;
  event_type: string;
  actor_name: string;
  event_details: Record<string, unknown> | null;
  occurred_at: string;
};

const statusLabels: Record<Activity["status"], string> = {
  draft: "Draft",
  published: "Published",
  ongoing: "Ongoing",
  completed: "Completed",
  cancelled: "Cancelled",
};

const participantStatusLabels: Record<Participant["participation_status"], string> = {
  pending: "Pending verification",
  verified: "Verified",
  rejected: "Rejected",
};

function formatDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTimestamp(value: string) {
  return new Date(value).toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  });
}

export default function ActivityManager({
  activity,
  initialParticipants,
  initialAudit,
}: {
  activity: Activity;
  initialParticipants: Participant[];
  initialAudit: AuditEntry[] | null;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [participants, setParticipants] = useState(initialParticipants);
  const [showAddForm, setShowAddForm] = useState(false);
  const [participantMode, setParticipantMode] = useState<"member" | "applicant" | "non_member">("non_member");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Array<Record<string, string>>>([]);
  const [searching, setSearching] = useState(false);
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [busyAction, setBusyAction] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const canAddParticipants = activity.status !== "cancelled" &&
    (activity.status !== "completed" || activity.is_historical);

  async function refreshParticipants() {
    const { data, error: loadError } = await supabase.rpc("get_activity_participants", {
      p_activity_id: activity.id,
    });
    if (loadError) {
      setError(loadError.message);
      return;
    }
    setParticipants((data ?? []) as Participant[]);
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
    event.preventDefault();
    setBusyAction(true);
    setError("");
    setNotice("");
    const { error: addError } = await supabase.rpc("add_activity_non_member_participant", {
      p_activity_id: activity.id,
      p_full_name: fullName.trim(),
      p_contact: contact.trim() || null,
      p_participation_role: role.trim() || null,
    });
    setBusyAction(false);
    if (addError) {
      setError(addError.message);
      return;
    }
    setFullName("");
    setContact("");
    setRole("");
    setShowAddForm(false);
    setNotice("Participant record added and marked pending verification.");
    await refreshParticipants();
    router.refresh();
  }

  async function decideParticipant(participantId: string, decision: "verified" | "rejected") {
    const reason = rejectionReasons[participantId]?.trim() ?? "";
    if (decision === "rejected" && !reason) {
      setError("A reason is required when rejecting a participation record.");
      return;
    }
    setBusyId(participantId);
    setError("");
    setNotice("");
    const { error: decisionError } = await supabase.rpc("verify_activity_participant", {
      p_participant_id: participantId,
      p_decision: decision,
      p_rejection_reason: decision === "rejected" ? reason : null,
    });
    setBusyId("");
    if (decisionError) {
      setError(decisionError.message);
      return;
    }
    setNotice(decision === "verified" ? "Participation verified." : "Participation rejected with a recorded reason.");
    await refreshParticipants();
    router.refresh();
  }

  async function changeStatus(nextStatus: "published" | "ongoing" | "completed" | "cancelled") {
    const confirmation = nextStatus === "cancelled"
      ? window.confirm("Cancel this activity? This action will be recorded in the audit history.")
      : true;
    if (!confirmation) return;
    setBusyAction(true);
    setError("");
    setNotice("");
    const { error: statusError } = await supabase.rpc("set_activity_status", {
      p_activity_id: activity.id,
      p_new_status: nextStatus,
    });
    setBusyAction(false);
    if (statusError) {
      setError(statusError.message);
      return;
    }
    setNotice("Activity status updated.");
    router.refresh();
  }

  const actions = activity.status === "draft"
    ? [
        { value: "published" as const, label: "Publish activity" },
        ...(activity.is_historical ? [{ value: "completed" as const, label: "Mark completed" }] : []),
        { value: "cancelled" as const, label: "Cancel activity" },
      ]
    : activity.status === "published"
      ? [
          { value: "ongoing" as const, label: "Mark ongoing" },
          { value: "completed" as const, label: "Mark completed" },
          { value: "cancelled" as const, label: "Cancel activity" },
        ]
      : activity.status === "ongoing"
        ? [
            { value: "completed" as const, label: "Mark completed" },
            { value: "cancelled" as const, label: "Cancel activity" },
          ]
        : [];

  const pendingCount = participants.filter((p) => p.participation_status === "pending").length;
  const verifiedCount = participants.filter((p) => p.participation_status === "verified").length;

  return (
    <div className="mt-8 space-y-8">
      {(error || notice) && (
        <div role={error ? "alert" : "status"} className={error
          ? "border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          : "border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"}>
          {error || notice}
        </div>
      )}

      <section className="border border-[#470112]/10 bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Official activity record</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">{activity.title}</h2>
            <p className="mt-2 text-sm text-[#241b1d]/60">{activity.organizing_unit_name} · {activity.activity_type || "Activity"}</p>
          </div>
          <span className="border border-[#470112]/15 bg-[#faf7f2] px-3 py-1.5 text-xs font-bold text-[#470112]">
            {statusLabels[activity.status]}{activity.is_historical ? " · Historical" : ""}
          </span>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div><p className="text-xs font-bold uppercase tracking-wide text-[#241b1d]/45">Activity dates</p><p className="mt-1 text-sm font-semibold">{formatDate(activity.starts_on)}{activity.ends_on !== activity.starts_on ? " – " + formatDate(activity.ends_on) : ""}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wide text-[#241b1d]/45">Venue</p><p className="mt-1 text-sm font-semibold">{activity.venue || "Not specified"}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wide text-[#241b1d]/45">Participation</p><p className="mt-1 text-sm font-semibold">{participants.length} records · {verifiedCount} verified · {pendingCount} pending</p></div>
        </div>
        {actions.length > 0 && (
          <div className="mt-7 flex flex-wrap gap-3 border-t border-[#470112]/10 pt-5">
            {actions.map((action) => (
              <button key={action.value} type="button" disabled={busyAction} onClick={() => changeStatus(action.value)}
                className={action.value === "cancelled"
                  ? "border border-red-200 px-4 py-2.5 text-sm font-bold text-red-800 disabled:opacity-50"
                  : "bg-[#470112] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"}>
                {busyAction ? "Please wait…" : action.label}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="border border-[#470112]/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#470112]/10 p-6">
          <div>
            <h2 className="text-xl font-extrabold text-[#470112]">Participation registry</h2>
            <p className="mt-1 text-sm text-[#241b1d]/55">Members, membership applicants, and non-member participants are recorded separately.</p>
          </div>
          {canAddParticipants && (
            <button type="button" onClick={() => { setShowAddForm((value) => !value); setError(""); }}
              className="bg-[#470112] px-4 py-2.5 text-sm font-bold text-white">
              {showAddForm ? "Close form" : "+ Add participant"}
            </button>
          )}
        </div>

        {showAddForm && (
          <div className="border-b border-[#470112]/10 bg-[#faf7f2] p-6">
            <div className="mb-5 flex flex-wrap gap-2">
              {([["member","Existing member"],["applicant","Membership applicant"],["non_member","Non-member volunteer"]] as const).map(([mode,label]) => (
                <button key={mode} type="button" onClick={() => { setParticipantMode(mode); setSearchResults([]); setSearchTerm(""); setError(""); setNotice(""); }}
                  className={participantMode===mode ? "bg-[#470112] px-4 py-2 text-sm font-bold text-white" : "border border-[#470112]/20 bg-white px-4 py-2 text-sm font-bold text-[#470112]"}>
                  {label}
                </button>
              ))}
            </div>
            {participantMode === "non_member" ? (
              <form onSubmit={addNonMember} className="grid gap-4 md:grid-cols-3">
                <label className="text-sm font-bold text-[#241b1d]">Full name
                  <input required maxLength={200} value={fullName} onChange={(e)=>setFullName(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="Participant's full name" />
                </label>
                <label className="text-sm font-bold text-[#241b1d]">Contact <span className="font-normal text-[#241b1d]/50">(optional)</span>
                  <input maxLength={240} value={contact} onChange={(e)=>setContact(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="Email or phone, if needed" />
                </label>
                <label className="text-sm font-bold text-[#241b1d]">Participation role <span className="font-normal text-[#241b1d]/50">(optional)</span>
                  <input maxLength={120} value={role} onChange={(e)=>setRole(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="e.g. Volunteer" />
                </label>
                <div className="md:col-span-3"><button disabled={busyAction} className="bg-[#470112] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busyAction ? "Adding…" : "Add non-member"}</button></div>
              </form>
            ) : (
              <div className="space-y-4">
                <label className="block text-sm font-bold text-[#241b1d]">
                  Search {participantMode === "member" ? "members by name or membership number" : "applicants by name"}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <input value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter"){e.preventDefault();void searchExistingParticipants();}}}
                      className="min-w-[240px] flex-1 border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder={participantMode==="member" ? "Name or SUB-YYYY-000001" : "Applicant name"} />
                    <button type="button" disabled={searching} onClick={searchExistingParticipants} className="bg-[#470112] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{searching ? "Searching…" : "Search"}</button>
                  </div>
                </label>
                <label className="block max-w-md text-sm font-bold text-[#241b1d]">Participation role <span className="font-normal text-[#241b1d]/50">(optional)</span>
                  <input maxLength={120} value={role} onChange={(e)=>setRole(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-3 py-2.5 font-normal" placeholder="e.g. Volunteer" />
                </label>
                {searchResults.length>0 && <ul className="divide-y divide-[#470112]/10 border border-[#470112]/10 bg-white">
                  {searchResults.map(record => {
                    const id = participantMode==="member" ? record.membership_id : record.application_id;
                    return <li key={id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div><p className="font-bold text-[#470112]">{record.display_name}</p><p className="mt-1 text-xs text-[#241b1d]/55">{participantMode==="member" ? [record.membership_number,record.chapter_name,record.membership_status].filter(Boolean).join(" · ") : [record.application_status,record.chapter_name].filter(Boolean).join(" · ")}</p></div>
                      <button type="button" disabled={busyAction} onClick={()=>addExistingParticipant(id)} className="bg-[#045B01] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busyAction ? "Adding…" : "Add to activity"}</button>
                    </li>;
                  })}
                </ul>}
                <p className="text-xs text-[#241b1d]/55">Existing records are linked directly. No new membership, applicant, or person record is created.</p>
              </div>
            )}
          </div>
        )}

        {participants.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#241b1d]/55">No participants have been registered for this activity.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#faf7f2] text-[#470112]"><tr>
                {["Participant", "Record type", "Role", "Verification", "Actions"].map((label) => <th key={label} className="px-5 py-3 font-bold">{label}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-[#470112]/10">
                {participants.map((participant) => (
                  <tr key={participant.participant_id}>
                    <td className="px-5 py-4"><p className="font-bold text-[#470112]">{participant.display_name}</p>{participant.membership_number && <p className="mt-1 text-xs text-[#241b1d]/50">{participant.membership_number}</p>}</td>
                    <td className="px-5 py-4 capitalize">{participant.participant_type.replace("_", " ")}</td>
                    <td className="px-5 py-4">{participant.participation_role || "Not specified"}</td>
                    <td className="px-5 py-4">
                      <span className="font-semibold">{participantStatusLabels[participant.participation_status]}</span>
                      {participant.verified_at && <p className="mt-1 text-xs text-[#241b1d]/50">{formatTimestamp(participant.verified_at)}</p>}
                    </td>
                    <td className="px-5 py-4">
                      {participant.participation_status === "pending" ? (
                        <div className="flex min-w-[230px] flex-col gap-2">
                          <button type="button" disabled={busyId === participant.participant_id} onClick={() => decideParticipant(participant.participant_id, "verified")}
                            className="w-fit bg-[#045B01] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Verify</button>
                          <input value={rejectionReasons[participant.participant_id] || ""} onChange={(e) => setRejectionReasons((current) => ({ ...current, [participant.participant_id]: e.target.value }))}
                            placeholder="Reason required to reject" className="border border-[#470112]/15 px-2 py-2 text-xs" />
                          <button type="button" disabled={busyId === participant.participant_id} onClick={() => decideParticipant(participant.participant_id, "rejected")}
                            className="w-fit border border-red-200 px-3 py-2 text-xs font-bold text-red-800 disabled:opacity-50">Reject</button>
                        </div>
                      ) : <span className="text-xs text-[#241b1d]/45">No action available</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {initialAudit && (
        <section className="border border-[#470112]/10 bg-white">
          <div className="border-b border-[#470112]/10 p-6">
            <h2 className="text-xl font-extrabold text-[#470112]">Activity audit history</h2>
            <p className="mt-1 text-sm text-[#241b1d]/55">A chronological record of important activity and participation changes.</p>
          </div>
          {initialAudit.length === 0 ? <p className="p-6 text-sm text-[#241b1d]/55">No audit entries are available.</p> : (
            <ol className="divide-y divide-[#470112]/10">
              {initialAudit.map((entry) => (
                <li key={entry.id} className="p-5">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="text-sm font-bold text-[#470112]">{entry.event_type.replaceAll(".", " ").replaceAll("_", " ")}</p>
                    <time className="text-xs text-[#241b1d]/50">{formatTimestamp(entry.occurred_at)}</time>
                  </div>
                  <p className="mt-1 text-xs text-[#241b1d]/60">Recorded by {entry.actor_name}</p>
                  {entry.event_details && <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words bg-[#faf7f2] p-3 text-xs text-[#241b1d]/70">{JSON.stringify(entry.event_details, null, 2)}</pre>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
