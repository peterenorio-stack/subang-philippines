import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type AttendanceSession = {
  session_id: string;
  session_name: string;
  starts_at: string;
  ends_at: string;
  attendance_status: "present" | "absent" | "excused" | "not_recorded";
  attendance_source: "manual" | "imported" | "qr" | null;
  checked_in_at: string | null;
};

type ActivityHistoryItem = {
  activity_id: string;
  activity_title: string;
  activity_type: string | null;
  starts_on: string;
  ends_on: string;
  venue: string | null;
  organizing_unit_name: string;
  activity_status: string;
  participation_role: string | null;
  participation_verified_at: string | null;
  attendance_sessions: AttendanceSession[];
};

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  });
}

function statusLabel(status: AttendanceSession["attendance_status"]) {
  if (status === "not_recorded") return "Not recorded";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function statusClass(status: AttendanceSession["attendance_status"]) {
  if (status === "present") return "bg-green-50 text-green-800";
  if (status === "absent") return "bg-red-50 text-red-800";
  if (status === "excused") return "bg-amber-50 text-amber-800";
  return "bg-stone-100 text-stone-700";
}

export default async function MemberActivityHistoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/member/login");

  const { data: account, error: accountError } = await supabase.rpc(
    "get_my_member_account_status"
  );

  if (accountError || account?.status !== "active") {
    redirect("/member/activate");
  }

  const { data, error } = await supabase.rpc("get_my_activity_history");

  const activities = (data ?? []) as ActivityHistoryItem[];

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="flex items-center gap-3 font-extrabold text-[#470112]">
            <img src="/assets/logo/subang-logo.png" alt="" className="h-10 w-10 object-contain" />
            <span>SUBANG PHILIPPINES</span>
          </Link>
          <form action="/member/logout" method="post">
            <button className="text-sm font-bold text-[#470112] underline">Sign out</button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:py-12">
        <Link href="/member" className="text-sm font-bold text-[#045B01] hover:underline">
          ← Back to Member Portal
        </Link>

        <p className="mt-8 text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">
          Member Portal
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#470112] sm:text-4xl">
          My Activity History
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#241b1d]/65">
          Your verified participation in official Subang activities and the attendance
          recorded for each session. These records are read-only.
        </p>

        {error ? (
          <section className="mt-8 border border-red-200 bg-white p-6">
            <h2 className="font-extrabold text-red-800">Activity history is temporarily unavailable</h2>
            <p className="mt-2 text-sm text-[#241b1d]/70">
              We could not retrieve your records. Please refresh the page or try again later.
            </p>
          </section>
        ) : activities.length === 0 ? (
          <section className="mt-8 border border-[#470112]/10 bg-white p-8">
            <h2 className="text-lg font-extrabold text-[#470112]">No verified activity records yet</h2>
            <p className="mt-2 text-sm leading-6 text-[#241b1d]/65">
              Once your participation in an official Subang activity has been verified,
              it will appear here. Pending or rejected participation records are not displayed.
            </p>
          </section>
        ) : (
          <div className="mt-8 space-y-5">
            <div className="border border-[#470112]/10 bg-white px-6 py-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">
                Verified activities
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#470112]">{activities.length}</p>
            </div>

            {activities.map((activity) => (
              <article key={activity.activity_id} className="border border-[#470112]/10 bg-white p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#470112]">{activity.activity_title}</h2>
                    <p className="mt-1 text-sm text-[#241b1d]/65">
                      {formatDate(activity.starts_on)}
                      {activity.ends_on !== activity.starts_on && ` – ${formatDate(activity.ends_on)}`}
                    </p>
                  </div>
                  <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                    Participation verified
                  </span>
                </div>

                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#241b1d]/50">Organizing chapter / unit</dt>
                    <dd className="mt-1 font-semibold text-[#241b1d]">{activity.organizing_unit_name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#241b1d]/50">Venue</dt>
                    <dd className="mt-1 font-semibold text-[#241b1d]">{activity.venue || "Not specified"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#241b1d]/50">Activity type</dt>
                    <dd className="mt-1 font-semibold text-[#241b1d]">{activity.activity_type || "Not specified"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#241b1d]/50">Participation role</dt>
                    <dd className="mt-1 font-semibold text-[#241b1d]">{activity.participation_role || "Participant"}</dd>
                  </div>
                </dl>

                <div className="mt-6 border-t border-[#470112]/10 pt-5">
                  <h3 className="text-sm font-extrabold text-[#470112]">Session attendance</h3>
                  {activity.attendance_sessions.length === 0 ? (
                    <p className="mt-2 text-sm text-[#241b1d]/60">
                      No attendance sessions have been recorded for this activity.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-3">
                      {activity.attendance_sessions.map((session) => (
                        <div key={session.session_id} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-[#faf7f2] p-4">
                          <div>
                            <p className="text-sm font-bold text-[#241b1d]">{session.session_name}</p>
                            <p className="mt-1 text-xs text-[#241b1d]/60">
                              {formatDateTime(session.starts_at)} – {formatDateTime(session.ends_at)}
                            </p>
                            {session.checked_in_at && (
                              <p className="mt-1 text-xs text-[#241b1d]/60">
                                Recorded check-in: {formatDateTime(session.checked_in_at)}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusClass(session.attendance_status)}`}>
                              {statusLabel(session.attendance_status)}
                            </span>
                            {session.attendance_source && (
                              <p className="mt-1 text-xs text-[#241b1d]/55">
                                Source: {session.attendance_source.toUpperCase()}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
