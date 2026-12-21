"use client";

type Activity = { title: string; starts_on: string; ends_on: string; venue: string | null; organizing_unit_name: string };
type Participant = { participant_id: string; participant_type: string; display_name: string; membership_number: string | null; participation_role: string | null; participation_status: string };
type Session = { session_id: string; session_name: string; starts_at: string; ends_at: string };
type Attendance = { attendance_id: string; session_id: string; session_name: string; participant_id: string; participant_name: string; attendance_status: "present" | "absent" | "excused"; attendance_source: "manual" | "imported" | "qr"; checked_in_at: string | null; notes: string | null };

function timestamp(value: string | null) {
  return value ? new Date(value).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }) : "—";
}
function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+@\-\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
function downloadCsv(filename: string, rows: unknown[][]) {
  const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ActivityReports({ activity, participants, sessions, attendance }: {
  activity: Activity; participants: Participant[]; sessions: Session[]; attendance: Attendance[];
}) {
  const verified = participants.filter((p) => p.participation_status === "verified");
  const verifiedIds = new Set(verified.map((p) => p.participant_id));
  const sessionIds = new Set(sessions.map((s) => s.session_id));
  const inScopeAttendance = attendance.filter((a) => verifiedIds.has(a.participant_id) && sessionIds.has(a.session_id));
  const exceptions = attendance.filter((a) => !verifiedIds.has(a.participant_id) || !sessionIds.has(a.session_id));
  const present = inScopeAttendance.filter((a) => a.attendance_status === "present").length;
  const absent = inScopeAttendance.filter((a) => a.attendance_status === "absent").length;
  const excused = inScopeAttendance.filter((a) => a.attendance_status === "excused").length;
  const expected = verified.length * sessions.length;
  const notRecorded = Math.max(0, expected - inScopeAttendance.length);
  const assessed = present + absent;
  const rate = assessed ? Math.round((present / assessed) * 100) : 0;
  const completionRate = expected ? Math.round((inScopeAttendance.length / expected) * 100) : 0;
  const rows = verified.flatMap((participant) => sessions.map((session) => {
    const record = inScopeAttendance.find((a) => a.session_id === session.session_id && a.participant_id === participant.participant_id);
    return [
      activity.title, activity.organizing_unit_name, activity.starts_on, activity.ends_on, activity.venue ?? "",
      session.session_name, participant.display_name, participant.membership_number ?? "",
      participant.participant_type, participant.participation_role ?? "",
      record?.attendance_status ?? "Not recorded", record?.attendance_source ?? "",
      record?.checked_in_at ? timestamp(record.checked_in_at) : "", record?.notes ?? "",
      "Within expected participant-session scope",
    ];
  }));
  const exceptionRows = exceptions.map((record) => {
    const participant = participants.find((p) => p.participant_id === record.participant_id);
    const session = sessions.find((s) => s.session_id === record.session_id);
    const reasons = [
      !verifiedIds.has(record.participant_id) ? "participant is not currently verified" : "",
      !sessionIds.has(record.session_id) ? "session is unavailable" : "",
    ].filter(Boolean);
    return [
      activity.title, activity.organizing_unit_name, activity.starts_on, activity.ends_on, activity.venue ?? "",
      record.session_name || session?.session_name || "Unknown session", record.participant_name,
      participant?.membership_number ?? "", participant?.participant_type ?? "",
      participant?.participation_role ?? "", record.attendance_status, record.attendance_source,
      record.checked_in_at ? timestamp(record.checked_in_at) : "", record.notes ?? "",
      "Outside expected scope: " + reasons.join("; "),
    ];
  });
  const headers = ["Activity","Organizing unit","Start date","End date","Venue","Session","Participant","Membership number","Participant type","Participation role","Attendance status","Attendance source","Check-in time (Philippine time)","Notes","Report validation"];
  const exportRows = [headers, ...rows, ...exceptionRows];

  return (
    <section className="border border-[#470112]/10 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#470112]/10 p-6">
        <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Monitoring and evaluation</p><h2 className="mt-2 text-xl font-extrabold text-[#470112]">Activity reports</h2><p className="mt-1 text-sm text-[#241b1d]/55">A read-only summary calculated from verified participants and existing attendance records.</p></div>
        <button type="button" disabled={!sessions.length || !verified.length} onClick={() => downloadCsv("subang-activity-attendance-report.csv", exportRows)} className="bg-[#470112] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Export attendance CSV</button>
      </div>
      <div className="grid grid-cols-2 gap-px bg-[#470112]/10 sm:grid-cols-3 lg:grid-cols-7">
        {[
          ["Verified participants", verified.length], ["Sessions", sessions.length], ["Present", present],
          ["Absent", absent], ["Excused", excused], ["Not recorded", notRecorded], ["Scope exceptions", exceptions.length],
        ].map(([label, value]) => <div key={label} className="bg-white p-4"><p className="text-xs text-[#241b1d]/55">{label}</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-[#470112]">{value}</p></div>)}
      </div>
      <div className="border-b border-[#470112]/10 px-6 py-4">
        <div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-[#241b1d]/70">Attendance rate</span><span className="font-extrabold text-[#470112]">{rate}%</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#470112]/10"><div className="h-full rounded-full bg-[#045B01]" style={{ width: rate + "%" }} /></div>
        <p className="mt-2 text-xs text-[#241b1d]/50">Attendance rate is present divided by recorded present and absent entries. Excused and unrecorded slots are excluded from this rate.</p>
        <div className="mt-5 flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-[#241b1d]/70">Record completion</span><span className="font-extrabold text-[#470112]">{completionRate}%</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#470112]/10"><div className="h-full rounded-full bg-[#00619F]" style={{ width: completionRate + "%" }} /></div>
        <p className="mt-2 text-xs text-[#241b1d]/50">Recorded entries divided by all expected verified participant-session slots. Excused entries count as recorded; missing entries remain unrecorded, not absent.</p>
      </div>
      {exceptions.length > 0 && <div className="border-b border-amber-300 bg-amber-50 px-6 py-4 text-sm text-amber-950"><p className="font-bold">Review required: {exceptions.length} attendance record(s) fall outside the current verified participant and session list.</p><p className="mt-1">These records are excluded from the attendance totals and rate, but retained in the CSV export with an exception note. Review the participant's current verification and the session record before making any correction.</p></div>}
      <div className="p-6">
        <h3 className="font-bold text-[#470112]">Session breakdown</h3>
        {sessions.length === 0 ? <p className="mt-3 text-sm text-[#241b1d]/55">No attendance sessions have been created.</p> : <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-[#faf7f2] text-xs text-[#470112]"><tr>{["Session","Present","Absent","Excused","QR","Manual","Imported"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-[#470112]/10">{sessions.map((session) => { const records = inScopeAttendance.filter((a) => a.session_id === session.session_id); return <tr key={session.session_id}><td className="px-3 py-3"><p className="font-semibold">{session.session_name}</p><p className="text-xs text-[#241b1d]/50">{timestamp(session.starts_at)}</p></td>{["present","absent","excused"].map((status) => <td key={status} className="px-3 py-3 tabular-nums">{records.filter((a) => a.attendance_status === status).length}</td>)}{["qr","manual","imported"].map((source) => <td key={source} className="px-3 py-3 tabular-nums">{records.filter((a) => a.attendance_source === source).length}</td>)}</tr>; })}</tbody></table></div>}
      </div>
      <div className="border-t border-[#470112]/10 p-6">
        <h3 className="font-bold text-[#470112]">Attendance records</h3>
        {rows.length === 0 ? <p className="mt-3 text-sm text-[#241b1d]/55">Verified participants and attendance sessions are needed to generate a report.</p> : <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#faf7f2] text-xs text-[#470112]"><tr>{["Participant","Membership no.","Session","Status","Source","Check-in time"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-[#470112]/10">{verified.flatMap((participant) => sessions.map((session) => { const record = inScopeAttendance.find((a) => a.session_id === session.session_id && a.participant_id === participant.participant_id); return <tr key={session.session_id + participant.participant_id}><td className="px-3 py-3 font-semibold">{participant.display_name}</td><td className="px-3 py-3">{participant.membership_number ?? "—"}</td><td className="px-3 py-3">{session.session_name}</td><td className="px-3 py-3 capitalize">{record?.attendance_status ?? "Not recorded"}</td><td className="px-3 py-3 uppercase">{record?.attendance_source ?? "—"}</td><td className="px-3 py-3">{timestamp(record?.checked_in_at ?? null)}</td></tr>; }))}</tbody></table></div>}
        {exceptions.length > 0 && <div className="mt-5"><h4 className="text-sm font-bold text-amber-950">Records outside expected scope</h4><div className="mt-2 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-amber-50 text-xs text-amber-950"><tr>{["Participant","Session","Status","Source","Check-in time"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-amber-200">{exceptions.map((record) => <tr key={record.attendance_id}><td className="px-3 py-3 font-semibold">{record.participant_name}</td><td className="px-3 py-3">{record.session_name}</td><td className="px-3 py-3 capitalize">{record.attendance_status}</td><td className="px-3 py-3 uppercase">{record.attendance_source}</td><td className="px-3 py-3">{timestamp(record.checked_in_at)}</td></tr>)}</tbody></table></div></div>}
        <p className="mt-3 text-xs text-[#241b1d]/50">The report includes one row per verified participant per session. Missing records remain “Not recorded”; the report does not create or alter attendance entries.</p>
      </div>
    </section>
  );
}
