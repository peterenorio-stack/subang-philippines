import Link from "next/link";

type AdminNavigationProps = {
  currentPath: string;
};

const organizationLinks = [
  { href: "/admin/chapters", label: "Chapter directory" },
];

const membershipLinks = [
  { href: "/admin/membership", label: "National HR register" },
  { href: "/admin/membership/directory", label: "Member directory" },
  { href: "/admin/membership/processing", label: "Chapter processing" },
  { href: "/admin/membership/enrollment", label: "National enrollment" },
  { href: "/admin/membership/corrections", label: "Date corrections" },
];

function isCurrent(currentPath: string, href: string) {
  return currentPath === href;
}

export default function AdminNavigation({ currentPath }: AdminNavigationProps) {
  const organizationActive = organizationLinks.some((item) => isCurrent(currentPath, item.href));
  const membershipActive = membershipLinks.some((item) => isCurrent(currentPath, item.href));

  return (
    <nav aria-label="Administration" className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#470112]">
      <details className="group relative">
        <summary className={`cursor-pointer list-none rounded-lg px-3 py-2 hover:bg-[#faf7f2] [&::-webkit-details-marker]:hidden ${organizationActive ? "bg-[#faf7f2] text-[#00619F]" : ""}`}>
          Organization <span aria-hidden="true" className="ml-1 text-xs">▾</span>
        </summary>
        <div className="absolute left-0 top-full z-50 mt-1 min-w-48 rounded-xl border border-[#470112]/10 bg-white p-2 shadow-lg">
          {organizationLinks.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(currentPath, item.href) ? "page" : undefined} className={`block rounded-lg px-3 py-2 hover:bg-[#faf7f2] hover:text-[#00619F] ${isCurrent(currentPath, item.href) ? "bg-[#faf7f2] text-[#00619F]" : ""}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </details>

      <details className="group relative">
        <summary className={`cursor-pointer list-none rounded-lg px-3 py-2 hover:bg-[#faf7f2] [&::-webkit-details-marker]:hidden ${membershipActive ? "bg-[#faf7f2] text-[#00619F]" : ""}`}>
          Membership <span aria-hidden="true" className="ml-1 text-xs">▾</span>
        </summary>
        <div className="absolute left-0 top-full z-50 mt-1 min-w-56 rounded-xl border border-[#470112]/10 bg-white p-2 shadow-lg">
          {membershipLinks.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(currentPath, item.href) ? "page" : undefined} className={`block rounded-lg px-3 py-2 hover:bg-[#faf7f2] hover:text-[#00619F] ${isCurrent(currentPath, item.href) ? "bg-[#faf7f2] text-[#00619F]" : ""}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </details>

      <form action="/admin/logout" method="post">
        <button className="rounded-lg px-3 py-2 hover:bg-[#faf7f2] hover:text-[#00619F]">Sign out</button>
      </form>
    </nav>
  );
}
