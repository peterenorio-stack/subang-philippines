import Link from "next/link";
import { redirect } from "next/navigation";
import AdminNavigation from "@/app/admin/AdminNavigation";
import { createClient } from "@/lib/supabase/server";

type DashboardSummary = {
  active_members: number;
  total_members: number;
  active_chapters: number;
  total_chapters: number;
  current_appointments: number;
};

type DashboardOperations = {
  pending_account_activations: number;
  pending_chapter_transfers: number;
  non_active_memberships: number;
  inactive_chapters: number;
};

const dashboardLinks = [
  {
    href: "/admin/activities",
    title: "Activity registry",
    description: "View official activities recorded within your organizational permission scope.",
    group: "Programs and activities",
  },
  {
    href: "/admin/chapters",
    title: "Chapter directory",
    description: "Review Subang chapters and their organizational placement.",
    group: "Organization",
  },
  {
    href: "/admin/membership/directory",
    title: "Member directory",
    description: "Search officially enrolled members and review membership records.",
    group: "Membership",
  },
  {
    href: "/admin/appointments",
    title: "Appointments",
    description: "Review leadership appointment matters and governance cases.",
    group: "Governance",
  },
  {
    href: "/admin/membership",
    title: "National HR register",
    description: "Access the national membership application and HR register.",
    group: "Membership",
  },
];

function MetricCard({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <div className="border border-[#470112]/10 bg-white p-6">
      <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">{label}</p>
      <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#470112]">{value.toLocaleString("en-PH")}</p>
      <p className="mt-2 text-sm text-[#241b1d]/60">{detail}</p>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const [{ data, error }, { data: operationsData, error: operationsError }] = await Promise.all([
    supabase.rpc("get_national_executive_dashboard_summary"),
    supabase.rpc("get_national_executive_dashboard_operations"),
  ]);
  if (error || !data?.[0]) {
    return (
      <main className="min-h-screen bg-[#faf7f2]">
        <header className="border-b border-[#470112]/10 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
            <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
            <AdminNavigation currentPath="/admin" />
          </div>
        </header>
        <div className="mx-auto max-w-4xl px-5 py-16">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">National leadership</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#470112]">Executive President Dashboard</h1>
          <div className="mt-6 border border-[#B28A3B]/40 bg-[#FBF7ED] p-6">
            <h2 className="font-bold text-[#470112]">Dashboard access is not yet available</h2>
            <p className="mt-2 text-sm leading-6 text-[#241b1d]/70">
              {error?.message?.includes("Only the National Executive President")
                ? "This dashboard is reserved for the National Executive President account."
                : "The dashboard database migration must be applied before this page can display national summary figures."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  const summary = data[0] as DashboardSummary;
  const operations = !operationsError && operationsData?.[0]
    ? operationsData[0] as DashboardOperations
    : null;

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <AdminNavigation currentPath="/admin" />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">National leadership</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#470112]">Executive President Dashboard</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
          Organization-wide oversight of Subang Philippines. This first release is read-only and displays verified records from the membership, chapter, and appointment registers.
        </p>

        <section aria-label="Organization overview" className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard label="Active members" value={Number(summary.active_members)} detail={`${Number(summary.total_members).toLocaleString("en-PH")} total membership records`} />
          <MetricCard label="Active chapters" value={Number(summary.active_chapters)} detail={`${Number(summary.total_chapters).toLocaleString("en-PH")} total chapter records`} />
          <MetricCard label="Current appointments" value={Number(summary.current_appointments)} detail="Active appointments within their recorded dates" />
          {operations && (
            <>
              <MetricCard label="Pending account activations" value={Number(operations.pending_account_activations)} detail="Member accounts awaiting HR/Membership review" />
              <MetricCard label="Pending chapter transfers" value={Number(operations.pending_chapter_transfers)} detail="Membership chapter-transfer requests awaiting review" />
              <MetricCard label="Non-active memberships" value={Number(operations.non_active_memberships)} detail="Membership records not currently marked active" />
              <MetricCard label="Inactive chapters" value={Number(operations.inactive_chapters)} detail="Chapter records currently marked inactive" />
            </>
          )}
        </section>
        {operationsError && (
          <p className="mt-4 text-xs text-[#241b1d]/55">
            Additional operational indicators will appear after the dashboard operations migration is applied.
          </p>
        )}

        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-[#470112]">Management areas</h2>
          <p className="mt-1 text-sm text-[#241b1d]/65">Open an existing management workspace.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {dashboardLinks.map((item) => (
              <Link key={item.href} href={item.href} className="group border border-[#470112]/10 bg-white p-6 transition hover:border-[#B28A3B]/60 hover:shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">{item.group}</p>
                <h3 className="mt-2 text-lg font-extrabold text-[#470112] group-hover:text-[#00619F]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#241b1d]/65">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
        <p className="mt-10 text-xs text-[#241b1d]/50">Figures reflect current database records. Activity participation, attendance, and certificate metrics will be added with their respective systems.</p>
      </div>
    </main>
  );
}
