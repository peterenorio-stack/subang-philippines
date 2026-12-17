import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AdminNavigation from "@/app/admin/AdminNavigation";
import { createClient } from "@/lib/supabase/server";
import ActivityManager from "./ActivityManager";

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

export default async function ActivityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: activityRows, error: activityError } = await supabase.rpc("get_activities", { p_organizing_unit_id: null, p_status: null });
  if (activityError) {
    return <main className="min-h-screen bg-[#faf7f2] p-8"><p role="alert" className="mx-auto max-w-3xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">Activity could not be loaded: {activityError.message}</p></main>;
  }
  const activity = ((activityRows ?? []) as Activity[]).find((row) => row.id === id);
  if (!activity) notFound();

  const [
    { data: participantRows, error: participantError },
    { data: auditRows },
    { data: sessionRows, error: sessionError },
    { data: attendanceRows, error: attendanceError },
    { data: correctionWindowOpen, error: correctionWindowError },
  ] = await Promise.all([
    supabase.rpc("get_activity_participants", { p_activity_id: id }),
    supabase.rpc("get_activity_audit", { p_activity_id: id, p_limit: 100 }),
    supabase.rpc("get_activity_attendance_sessions", { p_activity_id: id }),
    supabase.rpc("get_activity_attendance", { p_activity_id: id }),
    supabase.rpc("get_activity_correction_window", { p_activity_id: id }),
  ]);

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5"><Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link><AdminNavigation currentPath="/admin/activities" /></div></header>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <Link href="/admin/activities" className="text-sm font-bold text-[#00619F] hover:underline">← Back to activity registry</Link>
        <div className="mt-5"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Programs and activities</p><h1 className="mt-2 text-3xl font-extrabold text-[#470112]">Activity management</h1></div>
        {participantError ? <p role="alert" className="mt-7 border border-red-200 bg-red-50 p-5 text-sm text-red-900">Participation records could not be loaded: {participantError.message}</p>
        : sessionError || attendanceError ? <p role="alert" className="mt-7 border border-red-200 bg-red-50 p-5 text-sm text-red-900">Attendance information could not be loaded: {sessionError?.message || attendanceError?.message}</p>
        : correctionWindowError ? <p role="alert" className="mt-7 border border-red-200 bg-red-50 p-5 text-sm text-red-900">Correction-window status could not be loaded: {correctionWindowError.message}</p>
        : <ActivityManager activity={{...activity, correction_window_open: Boolean(correctionWindowOpen)}} initialParticipants={(participantRows ?? []) as Participant[]} initialAudit={(auditRows ?? null) as AuditEntry[] | null} initialSessions={(sessionRows ?? []) as Session[]} initialAttendance={(attendanceRows ?? []) as Attendance[]} />}
      </div>
    </main>
  );
}
