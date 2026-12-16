import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MembershipInbox from "./MembershipInbox";

export default async function MembershipManagementPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm font-bold text-[#470112]">
            <Link href="/admin/chapters" className="hover:text-[#00619F]">Chapter directory</Link>
            <Link href="/admin/membership" className="text-[#00619F]">National HR register</Link>\n            <Link href="/admin/membership/directory" className="hover:text-[#00619F]">Member directory</Link>
            <Link href="/admin/membership/processing" className="hover:text-[#00619F]">Chapter processing</Link>
            <Link href="/admin/membership/enrollment" className="hover:text-[#00619F]">National enrollment</Link>
            <Link href="/admin/membership/corrections" className="hover:text-[#00619F]">Date corrections</Link>
            <form action="/admin/logout" method="post"><button className="hover:text-[#00619F]">Sign out</button></form>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">People and membership</p>
        <div className="mt-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#470112]">Membership management</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">Review the national application register, inspect applicant dossiers, and follow the recorded membership journey. This initial screen is read-only; decisions and workflow changes remain protected by database authorization.</p>
        </div>
        <MembershipInbox />
      </div>
    </main>
  );
}
