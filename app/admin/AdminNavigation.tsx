"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type AdminNavigationProps = {
  currentPath: string;
};

type MenuName = "organization" | "membership";

const organizationLinks = [
  { href: "/admin/chapters", label: "Chapter directory" },
  { href: "/admin/activities", label: "Activity registry" },
];

const membershipLinks = [
  { href: "/admin/membership", label: "National HR register" },
  { href: "/admin/membership/directory", label: "Member directory" },
  { href: "/admin/membership/processing", label: "Chapter processing" },
  { href: "/admin/membership/enrollment", label: "National enrollment" },
  { href: "/admin/membership/corrections", label: "Date corrections" },
  { href: "/admin/membership/profile-updates", label: "Profile corrections" },
];

function isCurrent(currentPath: string, href: string) {
  return currentPath === href;
}

export default function AdminNavigation({ currentPath }: AdminNavigationProps) {
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
  const navigationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);
  const organizationActive = organizationLinks.some((item) => isCurrent(currentPath, item.href));
  const membershipActive = membershipLinks.some((item) => isCurrent(currentPath, item.href));

  const toggleMenu = (menu: MenuName) => {
    setOpenMenu((current) => current === menu ? null : menu);
  };

  const menuButtonClass = (active: boolean) =>
    `rounded-lg px-3 py-2 hover:bg-[#faf7f2] ${active ? "bg-[#faf7f2] text-[#00619F]" : ""}`;

  const linkClass = (href: string) =>
    `block rounded-lg px-3 py-2 hover:bg-[#faf7f2] hover:text-[#00619F] ${isCurrent(currentPath, href) ? "bg-[#faf7f2] text-[#00619F]" : ""}`;

  return (
    <nav
      ref={navigationRef}
      aria-label="Administration"
      className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#470112]"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpenMenu(null);
      }}
    >
      <Link href="/admin" aria-current={isCurrent(currentPath, "/admin") ? "page" : undefined} onClick={() => setOpenMenu(null)} className={menuButtonClass(isCurrent(currentPath, "/admin"))}>
        Dashboard
      </Link>
      <Link href="/admin/appointments" aria-current={isCurrent(currentPath, "/admin/appointments") ? "page" : undefined} onClick={() => setOpenMenu(null)} className={menuButtonClass(isCurrent(currentPath, "/admin/appointments"))}>
        Appointments
      </Link>

      <div className="relative">
        <button
          type="button"
          aria-expanded={openMenu === "organization"}
          aria-haspopup="true"
          onClick={() => toggleMenu("organization")}
          className={menuButtonClass(organizationActive)}
        >
          Organization <span aria-hidden="true" className="ml-1 text-xs">▾</span>
        </button>
        {openMenu === "organization" && (
          <div className="absolute left-0 top-full z-50 mt-1 min-w-48 rounded-xl border border-[#470112]/10 bg-white p-2 shadow-lg">
            {organizationLinks.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isCurrent(currentPath, item.href) ? "page" : undefined} onClick={() => setOpenMenu(null)} className={linkClass(item.href)}>
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          aria-expanded={openMenu === "membership"}
          aria-haspopup="true"
          onClick={() => toggleMenu("membership")}
          className={menuButtonClass(membershipActive)}
        >
          Membership <span aria-hidden="true" className="ml-1 text-xs">▾</span>
        </button>
        {openMenu === "membership" && (
          <div className="absolute left-0 top-full z-50 mt-1 min-w-56 rounded-xl border border-[#470112]/10 bg-white p-2 shadow-lg">
            {membershipLinks.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isCurrent(currentPath, item.href) ? "page" : undefined} onClick={() => setOpenMenu(null)} className={linkClass(item.href)}>
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      <form action="/admin/logout" method="post">
        <button className="rounded-lg px-3 py-2 hover:bg-[#faf7f2] hover:text-[#00619F]">Sign out</button>
      </form>
    </nav>
  );
}
