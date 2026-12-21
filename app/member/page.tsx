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
  const { data: photoPath } = await supabase.rpc("get_my_profile_photo_path");
  const { data: photoData } = photoPath
    ? await supabase.storage.from("member-profile-photos").createSignedUrl(photoPath, 60 * 60)
    : { data: null };
  const { data: activityData, error: activityError } = await supabase.rpc("get_my_activity_history");
  const verifiedActivities = activityError ? null : (activityData ?? []).length;

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="flex items-center gap-3 font-extrabold text-[#470112]">
            <img src="/assets/logo/subang-logo.png" alt="" className="h-10 w-10 object-contain" />
            <span>SUBANG PHILIPPINES</span>
          </Link>
          <form action="/member/logout" method="post">
            <button className="text-sm font-bold text-[#470112] underline">Sign out</button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:py-10">
        <section className="relative overflow-hidden bg-[#00619F] px-6 py-8 text-white sm:px-9 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[36px] border-[#B28A3B]/25" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-[#B28A3B] bg-white/10">
              {photoData?.signedUrl ? (
                <img src={photoData.signedUrl} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                <span className="text-3xl font-extrabold text-white">{displayName.trim().charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#D9BD82]">Subang Member Portal</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome, {displayName}!</h1>
              <p className="mt-2 text-sm text-white/75">Your membership is active. Thank you for being part of the movement.</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85">
                <span>{data.membership_number}</span>
                {data.founding_identifier?.code && <span className="text-[#E7D2A4]">Founding identifier: {data.founding_identifier.code}</span>}
              </div>
            </div>
            <Link href="/member/profile" className="relative inline-flex shrink-0 items-center justify-center border border-white/40 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              Manage profile
            </Link>
          </div>
          <div className="relative mt-8 border-t border-white/15 pt-5">
            <p className="text-lg font-extrabold tracking-wide text-[#E7D2A4]">Live. Create. Inspire.</p>
            <p className="mt-1 text-sm text-white/65">A community of service, leadership, and action.</p>
          </div>
        </section>

        <section className="mt-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Your membership</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Your Subang at a glance</h2>
            </div>
            <span className="text-xs font-semibold text-[#241b1d]/50">Based on verified membership records</span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="border border-[#470112]/10 bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">Membership status</p>
              <p className="mt-2 text-2xl font-extrabold text-[#470112]">Active</p>
              <p className="mt-1 text-sm text-[#241b1d]/60">Your membership is in good standing.</p>
            </div>
            <div className="border border-[#470112]/10 bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">Verified activities</p>
              <p className="mt-2 text-2xl font-extrabold text-[#470112]">{verifiedActivities === null ? "Unavailable" : verifiedActivities}</p>
              <p className="mt-1 text-sm text-[#241b1d]/60">Official participation records.</p>
            </div>
            <div className="border border-[#B28A3B]/40 bg-[#FBF7ED] p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#8A641F]">Chapter</p>
              <p className="mt-2 text-lg font-extrabold text-[#470112]">{data.chapter_name || "Not assigned"}</p>
              <p className="mt-1 text-sm text-[#6D542C]">Your Subang chapter affiliation.</p>
            </div>
          </div>
        </section>

        <section className="mt-9">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Member services</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Everything you need, in one place.</h2>
            <p className="mt-2 text-sm text-[#241b1d]/65">Access your membership information and verified participation records.</p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DashboardLink href="/member/id" title="Digital Membership ID" description="View your digital identification and membership details." action="Open Digital ID" />
            <DashboardLink href="/member/profile" title="My Membership Profile" description="Review your verified information, update your profile picture, and request corrections to your details." action="View profile" />
            <DashboardLink href="/member/activities" title="My Activity History" description="Review your verified participation and session attendance." action="View activity history" />
          </div>
        </section>

        <section className="mt-9 border border-[#470112]/10 bg-white p-6 sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">The spirit of Subang</p>
          <h2 className="mt-3 max-w-3xl text-2xl font-extrabold leading-tight text-[#470112] sm:text-3xl">Your service helps turn shared hopes into meaningful community action.</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#241b1d]/65">Every initiative begins with people who choose to show up, work together, and make a difference. Thank you for being part of that work.</p>
        </section>
        <footer className="mt-10 border-t border-[#470112]/10 py-5 text-center text-xs text-[#241b1d]/45">SUBANG PHILIPPINES · Live. Create. Inspire.</footer>
      </div>
    </main>
  );
}

function DashboardLink({ href, title, description, action }: { href: string; title: string; description: string; action: string }) {
  return (
    <Link href={href} className="group flex min-h-44 flex-col border border-[#470112]/10 bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#470112]/30 hover:shadow-sm">
      <h3 className="text-lg font-extrabold text-[#470112]">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-[#241b1d]/65">{description}</p>
      <span className="mt-5 text-sm font-extrabold text-[#045B01] group-hover:underline">{action} →</span>
    </Link>
  );
}
