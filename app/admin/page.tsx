import Link from "next/link";
import { redirect } from "next/navigation";
import AdminNavigation from "@/app/admin/AdminNavigation";
import OfficerDashboard from "@/app/admin/OfficerDashboard";
import { createClient } from "@/lib/supabase/server";

type AdminDashboardContext = {
  is_national_executive_president: boolean;
  person_name: string;
  position_title: string | null;
  chapter_name: string | null;
  chapter_level: string | null;
  scope_unit_id: string | null;
  can_view_activities: boolean;
  can_manage_organization: boolean;
  can_process_membership: boolean;
};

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

function MetricCard({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <div className="border border-[#470112]/10 bg-white p-6">
      <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">{label}</p>
      <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#470112]">{value.toLocaleString("en-PH")}</p>
      <p className="mt-2 text-sm text-[#241b1d]/60">{detail}</p>
    </div>
  );
}

function WorkspaceLink({ href, title, description, group }: {
  href: string;
  title: string;
  description: string;
  group: string;
}) {
  return (
    <Link href={href} className="group border border-[#470112]/10 bg-white p-6 transition hover:border-[#B28A3B]/60 hover:shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">{group}</p>
      <h3 className="mt-2 text-lg font-extrabold text-[#470112] group-hover:text-[#00619F]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#241b1d]/65">{description}</p>
    </Link>
  );
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: officerContextRows, error: officerContextError } = await supabase.rpc("get_my_officer_dashboard_context");
  const officerContext = !officerContextError && officerContextRows?.[0]
    ? officerContextRows[0] as {
        is_national_executive_president: boolean;
        person_name: string;
        assignments: Array<{
          assignment_id: string;
          position_title: string;
          scope_type: string;
          scope_unit_id: string;
          scope_code: string;
          scope_name: string;
          unit_type: string;
          chapter_level: string | null;
          can_view_activities: boolean;
          can_manage_organization: boolean;
          can_process_membership: boolean;
          can_view_member_directory: boolean;
        }>;
        can_manage_hr: boolean;
        can_view_member_directory: boolean;
        can_view_activities: boolean;
        can_manage_organization: boolean;
        can_process_membership: boolean;
      }
    : null;

  const hasNonChapterAssignment = officerContext?.assignments?.some(
    assignment => assignment.scope_type !== "chapter"
  ) ?? false;

  if (officerContext && !officerContext.is_national_executive_president && (
    hasNonChapterAssignment ||
    officerContext.can_manage_hr
  )) {
    return (
      <OfficerDashboard
        personName={officerContext.person_name}
        assignments={officerContext.assignments}
        canManageHr={officerContext.can_manage_hr}
        canViewMemberDirectory={officerContext.can_view_member_directory}
        canViewActivities={officerContext.can_view_activities}
        canManageOrganization={officerContext.can_manage_organization}
        canProcessMembership={officerContext.can_process_membership}
      />
    );
  }

  const { data: contextRows, error: contextError } = await supabase.rpc("get_my_admin_dashboard_context");
  const context = contextRows?.[0] as AdminDashboardContext | undefined;

  if (contextError || !context) {
    return (
      <main className="min-h-screen bg-[#faf7f2]">
        <header className="border-b border-[#470112]/10 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
            <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          </div>
        </header>
        <div className="mx-auto max-w-4xl px-5 py-16">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Administration</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#470112]">Dashboard unavailable</h1>
          <p className="mt-4 border border-[#B28A3B]/40 bg-[#FBF7ED] p-6 text-sm leading-6 text-[#241b1d]/70">
            Your leadership dashboard context could not be loaded. No national dashboard information has been displayed. Please contact HR/Membership if this continues.
          </p>
          {contextError && <p className="mt-3 text-xs text-[#241b1d]/50">{contextError.message}</p>}
        </div>
      </main>
    );
  }

  if (!context.is_national_executive_president) {
    if (!context.position_title || !context.scope_unit_id) redirect("/member");

    const workspaceLinks = [
      ...((officerContext?.can_view_activities ?? context.can_view_activities) ? [{
        href: "/admin/activities",
        title: "Activity registry",
        description: "View and manage activities within your assigned chapter permissions.",
        group: "Programs and activities",
      }] : []),
      ...(officerContext?.can_view_member_directory ? [{
        href: "/admin/membership/directory",
        title: "Member directory",
        description: "View enrolled member records within your authorized chapter scope.",
        group: "Membership",
      }] : []),
      ...((officerContext?.can_manage_organization ?? context.can_manage_organization) ? [{
        href: "/admin/chapters",
        title: "Chapter directory",
        description: "Access chapter management functions permitted within your organizational scope.",
        group: "Organization",
      }] : []),
      ...((officerContext?.can_process_membership ?? context.can_process_membership) ? [{
        href: "/admin/membership/processing",
        title: "Chapter membership processing",
        description: "Review membership processing matters assigned to your chapter.",
        group: "Membership",
      }] : []),
    ];

    return (
      <main className="min-h-screen bg-[#faf7f2]">
        <header className="border-b border-[#470112]/10 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
            <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
            <AdminNavigation currentPath="/admin" />
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-5 py-12">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Chapter leadership workspace</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#470112]">{context.position_title} Dashboard</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
            Welcome, {context.person_name}. This workspace is for your current appointment at {context.chapter_name}. Available management areas are determined by your active appointment and chapter-scoped permissions.
          </p>
          <section aria-label="Leadership appointment" className="mt-9 border border-[#470112]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">Your current designation</p>
            <h2 className="mt-2 text-xl font-extrabold text-[#470112]">{context.position_title}</h2>
            <p className="mt-1 text-sm text-[#241b1d]/65">{context.chapter_name}</p>
          </section>
          <section className="mt-10">
            <h2 className="text-xl font-extrabold text-[#470112]">Your management areas</h2>
            <p className="mt-1 text-sm text-[#241b1d]/65">Only workspaces supported by your current chapter permissions are listed here.</p>
            {workspaceLinks.length > 0 ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {workspaceLinks.map((item) => <WorkspaceLink key={item.href} {...item} />)}
              </div>
            ) : (
              <p className="mt-5 border border-[#470112]/10 bg-white p-6 text-sm leading-6 text-[#241b1d]/65">
                Your leadership appointment is active. No additional management workspace is currently assigned to this position. Your member dashboard remains available.
              </p>
            )}
          </section>
        </div>
      </main>
    );
  }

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
            <h2 className="font-bold text-[#470112]">Dashboard data is not yet available</h2>
            <p className="mt-2 text-sm leading-6 text-[#241b1d]/70">
              The national summary could not be loaded. The system has not substituted another officer's dashboard or displayed unverified figures.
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
        {operationsError && <p className="mt-4 text-xs text-[#241b1d]/55">Additional operational indicators will appear after the dashboard operations migration is applied.</p>}
        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-[#470112]">Management areas</h2>
          <p className="mt-1 text-sm text-[#241b1d]/65">Open an existing management workspace.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {dashboardLinks.map((item) => <WorkspaceLink key={item.href} {...item} />)}
          </div>
        </section>
        <p className="mt-10 text-xs text-[#241b1d]/50">Figures reflect current database records. Activity participation, attendance, and certificate metrics will be added with their respective systems.</p>
      </div>
    </main>
  );
}
