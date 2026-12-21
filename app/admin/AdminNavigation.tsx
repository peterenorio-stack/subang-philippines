"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type AdminNavigationProps = {
  currentPath: string;
};

type MenuName = "organization" | "membership";

type DashboardContext = {
  is_national_executive_president: boolean;
  can_view_activities: boolean;
  can_manage_organization: boolean;
  can_process_membership: boolean;
  can_manage_hr: boolean;
  can_view_member_directory: boolean;
};

export default function AdminNavigation({ currentPath }: AdminNavigationProps) {
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
  const [context, setContext] = useState<DashboardContext | null>(null);
  const navigationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let mounted = true;
    const supabase = createClient();
    void supabase.rpc("get_my_officer_dashboard_context").then(({ data, error }) => {
      if (!mounted) return;
      if (!error && data?.[0]) {
        setContext(data[0] as DashboardContext);
        return;
      }
      void supabase.rpc("get_my_admin_dashboard_context").then(({ data: legacyData, error: legacyError }) => {
        if (!mounted || legacyError || !legacyData?.[0]) return;
        setContext({
          ...(legacyData[0] as Omit<DashboardContext, "can_manage_hr" | "can_view_member_directory">),
          can_manage_hr: false,
          can_view_member_directory: false,
        });
      });
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  const isNational = context?.is_national_executive_president === true;
  const organizationLinks = [
    ...(isNational || context?.can_manage_organization ? [
      { href: "/admin/chapters", label: "Chapter directory" },
    ] : []),
    ...(isNational || context?.can_view_activities ? [
      { href: "/admin/activities", label: "Activity registry" },
    ] : []),
  ];
  const membershipLinks = [
    ...(isNational ? [
      { href: "/admin/membership", label: "National HR register" },
      { href: "/admin/membership/directory", label: "Member directory" },
      { href: "/admin/membership/enrollment", label: "National enrollment" },
      { href: "/admin/membership/corrections", label: "Date corrections" },
      { href: "/admin/membership/profile-updates", label: "Profile corrections" },
    ] : context?.can_manage_hr ? [
      { href: "/admin/membership", label: "HR and membership register" },
    ] : []),
    ...(!isNational && context?.can_view_member_directory ? [
      { href: "/admin/membership/directory", label: "Member directory" },
    ] : []),
    ...(isNational || context?.can_process_membership ? [
      { href: "/admin/membership/processing", label: "Chapter processing" },
    ] : []),
  ];

  function isCurrent(href: string) {
    return currentPath === href;
  }

  const organizationActive = organizationLinks.some(item => isCurrent(item.href));
  const membershipActive = membershipLinks.some(item => isCurrent(item.href));

  const toggleMenu = (menu: MenuName) => {
    setOpenMenu(current => current === menu ? null : menu);
  };

  const menuButtonClass = (active: boolean) =>
    `rounded-lg px-3 py-2 hover:bg-[#faf7f2] ${active ? "bg-[#faf7f2] text-[#00619F]" : ""}`;

  const linkClass = (href: string) =>
    `block rounded-lg px-3 py-2 hover:bg-[#faf7f2] hover:text-[#00619F] ${isCurrent(href) ? "bg-[#faf7f2] text-[#00619F]" : ""}`;

  return (
    <nav
      ref={navigationRef}
      aria-label="Administration"
      className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#470112]"
      onKeyDown={event => {
        if (event.key === "Escape") setOpenMenu(null);
      }}
    >
      <Link href="/admin" aria-current={isCurrent("/admin") ? "page" : undefined} onClick={() => setOpenMenu(null)} className={menuButtonClass(isCurrent("/admin"))}>
        Dashboard
      </Link>
      {isNational && (
        <Link href="/admin/appointments" aria-current={isCurrent("/admin/appointments") ? "page" : undefined} onClick={() => setOpenMenu(null)} className={menuButtonClass(isCurrent("/admin/appointments"))}>
          Appointments
        </Link>
      )}

      {organizationLinks.length > 0 && (
        <div className="relative">
          <button type="button" aria-expanded={openMenu === "organization"} aria-haspopup="true" onClick={() => toggleMenu("organization")} className={menuButtonClass(organizationActive)}>
            Organization <span aria-hidden="true" className="ml-1 text-xs">▾</span>
          </button>
          {openMenu === "organization" && (
            <div className="absolute left-0 top-full z-50 mt-1 min-w-48 rounded-xl border border-[#470112]/10 bg-white p-2 shadow-lg">
              {organizationLinks.map(item => (
                <Link key={item.href} href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined} onClick={() => setOpenMenu(null)} className={linkClass(item.href)}>
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {membershipLinks.length > 0 && (
        <div className="relative">
          <button type="button" aria-expanded={openMenu === "membership"} aria-haspopup="true" onClick={() => toggleMenu("membership")} className={menuButtonClass(membershipActive)}>
            Membership <span aria-hidden="true" className="ml-1 text-xs">▾</span>
          </button>
          {openMenu === "membership" && (
            <div className="absolute left-0 top-full z-50 mt-1 min-w-56 rounded-xl border border-[#470112]/10 bg-white p-2 shadow-lg">
              {membershipLinks.map(item => (
                <Link key={item.href} href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined} onClick={() => setOpenMenu(null)} className={linkClass(item.href)}>
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <form action="/admin/logout" method="post">
        <button className="rounded-lg px-3 py-2 hover:bg-[#faf7f2] hover:text-[#00619F]">Sign out</button>
      </form>
    </nav>
  );
}
