import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import VeniceMembershipDateCorrection from "./VeniceMembershipDateCorrection";

export default async function MembershipDateCorrectionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm font-bold text-[#470112]">
            <Link href="/admin/membership" className="hover:text-[#00619F]">National HR register</Link>
            <Link href="/admin/membership/corrections" className="text-[#00619F]">Date corrections</Link>
            <form action="/admin/logout" method="post"><button className="hover:text-[#00619F]">Sign out</button></form>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">People and membership</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#470112]">Membership date correction</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">A controlled, authenticated workflow for this verified historical correction. Database authorization remains authoritative.</p>
        <VeniceMembershipDateCorrection />
      </div>
    </main>
  );
}
