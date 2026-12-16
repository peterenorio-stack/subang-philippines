import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ChapterManager from "./ChapterManager";

export default async function ChapterDirectoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <nav className="flex items-center gap-4 text-sm font-bold text-[#470112]">
            <Link href="/admin/chapters" className="text-[#00619F]">Chapter directory</Link>\n            <Link href="/admin/membership/directory" className="hover:text-[#00619F]">Member directory</Link>
            <Link href="/admin/membership" className="hover:text-[#00619F]">Membership</Link>
            <form action="/admin/logout" method="post"><button className="hover:text-[#00619F]">Sign out</button></form>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Organization management</p>
        <div className="mt-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#470112]">Chapter directory</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#241b1d]/65">Manage Subang chapters and their organizational placement. Registration and changes are validated by the database against your assigned organization.manage permission.</p>
        </div>
        <ChapterManager />
      </div>
    </main>
  );
}
