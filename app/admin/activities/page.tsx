import Link from "next/link";
import { redirect } from "next/navigation";
import AdminNavigation from "@/app/admin/AdminNavigation";
import { createClient } from "@/lib/supabase/server";
import ActivityRegistry, { type ActivityOrganizingUnit, type ActivityRow } from "./ActivityRegistry";

export default async function ActivitiesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const [
    { data: activities, error: activitiesError },
    { data: organizingUnits, error: unitsError },
  ] = await Promise.all([
    supabase.rpc("get_activities", {
      p_organizing_unit_id: null,
      p_status: null,
    }),
    supabase.rpc("get_activity_organizing_units"),
  ]);

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <AdminNavigation currentPath="/admin/activities" />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Programs and activities</p>
        <div className="mt-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#470112]">Activity registry</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
            View official Subang activities recorded within your organizational permission scope. Each activity provides the foundation for verified participation, attendance, and service-hour linkage.
          </p>
        </div>

        {activitiesError ? (
          <div role="alert" className="mt-8 border border-red-200 bg-red-50 p-6 text-sm text-red-900">
            <h2 className="font-extrabold">Activity records could not be loaded</h2>
            <p className="mt-2 break-words">{activitiesError.message}</p>
            <p className="mt-3 text-xs">Access requires an active person profile and the appropriate activity viewing or management permission.</p>
          </div>
        ) : (
          <>
            {unitsError && (
              <p role="status" className="mt-6 border border-[#B28A3B]/40 bg-[#FBF7ED] px-4 py-3 text-sm text-[#470112]">
                Activity viewing is available. The authorized organizing-unit list is not yet available, so activity creation will appear after the organizing-unit lookup migration is applied.
              </p>
            )}
            <ActivityRegistry
              activities={(activities ?? []) as ActivityRow[]}
              organizingUnits={(unitsError ? [] : organizingUnits ?? []) as ActivityOrganizingUnit[]}
            />
          </>
        )}
      </div>
    </main>
  );
}
