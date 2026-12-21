import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AdminNavigation from "@/app/admin/AdminNavigation";
import { createClient } from "@/lib/supabase/server";
import MemberQrAttendanceScanner from "./MemberQrAttendanceScanner";

type Activity = {
  id: string;
  title: string;
  status: "draft" | "published" | "ongoing" | "completed" | "cancelled";
  is_historical: boolean;
};
type Session = {
  session_id: string;
  session_name: string;
  starts_at: string;
  ends_at: string;
};

export default async function ActivityQrAttendancePage({
  params,
}: {
  params: Promise<{ id: string; sessionId: string }>;
}) {
  const { id, sessionId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const [
    { data: activityRows, error: activityError },
    { data: sessionRows, error: sessionError },
    { data: attendanceRows, error: attendanceError },
  ] = await Promise.all([
    supabase.rpc("get_activities", { p_organizing_unit_id: null, p_status: null }),
    supabase.rpc("get_activity_attendance_sessions", { p_activity_id: id }),
    supabase.rpc("get_activity_attendance", { p_activity_id: id }),
  ]);

  if (activityError || sessionError || attendanceError) {
    return (
      <main className="min-h-screen bg-[#faf7f2]">
        <header className="border-b border-[#470112]/10 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
            <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
            <AdminNavigation currentPath="/admin/activities" />
          </div>
        </header>
        <div className="mx-auto max-w-4xl px-5 py-10">
          <p role="alert" className="border border-red-200 bg-red-50 p-5 text-sm text-red-900">
            QR attendance scanner could not be loaded: {activityError?.message || sessionError?.message || attendanceError?.message}
          </p>
        </div>
      </main>
    );
  }

  const activity = ((activityRows ?? []) as Activity[]).find((item) => item.id === id);
  const session = ((sessionRows ?? []) as Session[]).find((item) => item.session_id === sessionId);
  if (!activity || !session || activity.status === "cancelled") notFound();

  if (activity.is_historical || !["published", "ongoing"].includes(activity.status)) {
    return (
      <main className="min-h-screen bg-[#faf7f2]">
        <header className="border-b border-[#470112]/10 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
            <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
            <AdminNavigation currentPath="/admin/activities" />
          </div>
        </header>
        <div className="mx-auto max-w-4xl px-5 py-10">
          <p className="border border-[#B28A3B]/40 bg-[#FBF7ED] p-5 text-sm text-[#470112]">
            QR check-in is available only for current, non-historical activities that are published or ongoing.
          </p>
          <Link href={`/admin/activities/${id}`} className="mt-5 inline-block text-sm font-bold text-[#00619F] hover:underline">← Back to activity record</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <AdminNavigation currentPath="/admin/activities" />
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-10">
        <MemberQrAttendanceScanner
          activityId={id}
          activityTitle={activity.title}
          sessionId={session.session_id}
          sessionName={session.session_name}
          startsAt={session.starts_at}
          endsAt={session.ends_at}
          initialAttendance={((attendanceRows ?? []) as Array<{ session_id: string; attendance_status: "present" | "absent" | "excused"; attendance_source: "manual" | "imported" | "qr"; checked_in_at: string | null }>).filter((row) => row.session_id === session.session_id)}
        />
      </div>
    </main>
  );
}
