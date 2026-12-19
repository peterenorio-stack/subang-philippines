import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function MemberDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/member/login");

  const { data, error } = await supabase.rpc("get_my_member_account_status");

  if (error || data?.status !== "active") {
    redirect("/member/activate");
  }

  const displayName = data.preferred_name || data.full_name || "Member";

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="flex items-center gap-3 font-extrabold text-[#470112]">
            <img src="/assets/logo/subang-logo.png" alt="" className="h-10 w-10 object-contain" />
            <span>SUBANG PHILIPPINES</span>
          </Link>
          <form action="/member/logout" method="post">
            <button className="text-sm font-bold text-[#470112] underline">Sign out</button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 sm:py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Member Portal</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#470112]">Welcome, {displayName}!</h1>
        <p className="mt-3 text-sm text-[#241b1d]/65">Your Subang membership is active.</p>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="border border-[#470112]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">Membership number</p>
            <p className="mt-2 text-xl font-extrabold text-[#470112]">{data.membership_number}</p>
          </div>
          <div className="border border-[#470112]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">Chapter</p>
            <p className="mt-2 text-xl font-extrabold text-[#470112]">{data.chapter_name}</p>
          </div>
          {data.founding_identifier?.code && (
            <div className="border border-[#B28A3B]/40 bg-[#FBF7ED] p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#8A641F]">Founding identifier</p>
              <p className="mt-2 text-xl font-extrabold text-[#470112]">{data.founding_identifier.code}</p>
              <p className="mt-1 text-sm font-semibold text-[#6D542C]">{data.founding_identifier.title}</p>
            </div>
          )}
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#470112]">Your membership</h2>
              <p className="mt-1 text-sm text-[#241b1d]/65">View your verified member information.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/member/profile"
                className="inline-flex items-center justify-center border border-[#470112]/40 px-5 py-3 text-sm font-bold text-[#470112] transition hover:bg-[#470112]/5"
              >
                View membership profile
              </Link>
              <Link
                href="/member/id"
                className="inline-flex items-center justify-center bg-[#470112] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#620018]"
              >
                View digital membership ID
              </Link>
              <Link
                href="/member/activities"
                className="inline-flex items-center justify-center border border-[#045B01] px-5 py-3 text-sm font-bold text-[#045B01] transition hover:bg-[#045B01]/5"
              >
                View activity history
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
