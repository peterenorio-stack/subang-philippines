"use client";

import Link from "next/link";
import AdminNavigation from "@/app/admin/AdminNavigation";

type Assignment = {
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
};

type Props = {
  personName: string;
  assignments: Assignment[];
  canManageHr: boolean;
  canViewMemberDirectory: boolean;
  canViewActivities: boolean;
  canManageOrganization: boolean;
  canProcessMembership: boolean;
};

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

export default function OfficerDashboard({
  personName,
  assignments,
  canManageHr,
  canViewMemberDirectory,
  canViewActivities,
  canManageOrganization,
  canProcessMembership,
}: Props) {
  const dashboardTitle = assignments.length === 1
    ? `${assignments[0].position_title} Dashboard`
    : "Officer Dashboard";

  const workspaces = [
    ...(canManageHr ? [{
      href: "/admin/membership",
      title: "National HR and Membership",
      description: "Review membership applications and account activation matters permitted by your HR assignment.",
      group: "Human resources and membership",
    }] : []),
    ...(canViewMemberDirectory ? [{
      href: "/admin/membership/directory",
      title: "Member directory",
      description: "View enrolled member records only within your authorized organizational scope.",
      group: "Membership",
    }] : []),
    ...(canProcessMembership ? [{
      href: "/admin/membership/processing",
      title: "Chapter membership processing",
      description: "Process applications assigned to chapters where you hold explicit membership permissions.",
      group: "Membership",
    }] : []),
    ...(canViewActivities ? [{
      href: "/admin/activities",
      title: "Programs and activity registry",
      description: "View activities and participation records within your assigned organizational permissions.",
      group: "Programs and activities",
    }] : []),
    ...(canManageOrganization ? [{
      href: "/admin/chapters",
      title: "Organization directory",
      description: "Access organizational records permitted by your active assignment.",
      group: "Organization",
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
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Officer workspace</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#470112]">{dashboardTitle}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
          Welcome, {personName}. Your dashboard is based on your active appointments and the permissions attached to their organizational scopes.
        </p>

        <section aria-label="Current appointments" className="mt-9">
          <h2 className="text-xl font-extrabold text-[#470112]">Your current designation{assignments.length === 1 ? "" : "s"}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {assignments.map((assignment) => (
              <article key={assignment.assignment_id} className="border border-[#470112]/10 bg-white p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">
                  {assignment.scope_type === "program" ? "Assigned program" :
                    assignment.scope_type === "chapter" ? "Chapter leadership" :
                    assignment.scope_type === "national" ? "National office" : "Organizational assignment"}
                </p>
                <h3 className="mt-2 text-lg font-extrabold text-[#470112]">{assignment.position_title}</h3>
                <p className="mt-1 text-sm text-[#241b1d]/65">{assignment.scope_name}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-extrabold text-[#470112]">Your management areas</h2>
          <p className="mt-1 text-sm text-[#241b1d]/65">Only workspaces supported by your current permission grants are listed.</p>
          {workspaces.length > 0 ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {workspaces.map((item) => <WorkspaceLink key={item.href} {...item} />)}
            </div>
          ) : (
            <p className="mt-5 border border-[#470112]/10 bg-white p-6 text-sm leading-6 text-[#241b1d]/65">
              Your appointment is active, but no additional management workspace is currently assigned to it. Your member dashboard remains available.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
