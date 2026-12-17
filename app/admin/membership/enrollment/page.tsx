import Link from "next/link";
import AdminNavigation from "@/app/admin/AdminNavigation";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NationalMembershipEnrollment from "./NationalMembershipEnrollment";

export default async function NationalMembershipEnrollmentPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <AdminNavigation currentPath="/admin/membership/enrollment" />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">People and membership</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#470112]">National membership enrollment</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">A separate, restricted pathway for legacy membership digitization and exceptional direct enrollment by the National Executive President.</p>
        <NationalMembershipEnrollment />
      </div>
    </main>
  );
}
