import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MemberProfilePhoto from "./MemberProfilePhoto";
import MemberProfileUpdates from "./MemberProfileUpdates";

export default async function MemberProfilePage() {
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

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/member" className="flex items-center gap-3 font-extrabold text-[#470112]">
            <img src="/assets/logo/subang-logo.png" alt="" className="h-10 w-10 object-contain" />
            <span>SUBANG PHILIPPINES</span>
          </Link>
          <form action="/member/logout" method="post">
            <button className="text-sm font-bold text-[#470112] underline">Sign out</button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-10 sm:py-12">
        <Link href="/member" className="text-sm font-bold text-[#045B01] hover:underline">
          ← Back to dashboard
        </Link>
        <p className="mt-8 text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Member Portal</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#470112] sm:text-4xl">My Membership Profile</h1>
        <p className="mt-3 text-sm leading-6 text-[#241b1d]/70">
          Your verified identity and membership information in Subang Philippines.
        </p>

        <MemberProfilePhoto initialUrl={photoData?.signedUrl || null} />

        <MemberProfileUpdates />

        <section className="mt-8 overflow-hidden border border-[#470112]/10 bg-white">
          <div className="border-b border-[#470112]/10 bg-[#470112] px-6 py-6 text-white sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-white/70">Member</p>
            <h2 className="mt-2 text-2xl font-extrabold">{displayName}</h2>
            {data.full_name && data.preferred_name && data.full_name !== data.preferred_name && (
              <p className="mt-1 text-sm text-white/75">Registered name: {data.full_name}</p>
            )}
          </div>

          <div className="grid gap-px bg-[#470112]/10 sm:grid-cols-2">
            <ProfileField label="Membership number" value={data.membership_number} />
            <ProfileField label="Membership status" value={data.membership_status || "Active"} />
            <ProfileField label="Chapter" value={data.chapter_name} />
            <ProfileField
              label="Founding identifier"
              value={data.founding_identifier?.code || "Not assigned"}
              detail={data.founding_identifier?.title}
              highlight={Boolean(data.founding_identifier?.code)}
            />
          </div>
        </section>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/member/id" className="inline-flex items-center justify-center bg-[#470112] px-5 py-3 text-sm font-bold text-white hover:bg-[#620018]">
            View digital membership ID
          </Link>
          <Link href="/member" className="inline-flex items-center justify-center border border-[#470112]/40 px-5 py-3 text-sm font-bold text-[#470112] hover:bg-[#470112]/5">
            Back to dashboard
          </Link>
        </div>

        <p className="mt-5 text-xs leading-5 text-[#241b1d]/55">
          Your profile picture can be updated at any time. Membership details shown here are drawn from your verified Subang membership record.
        </p>
      </div>
    </main>
  );
}

function ProfileField({
  label,
  value,
  detail,
  highlight = false,
}: {
  label: string;
  value?: string | null;
  detail?: string | null;
  highlight?: boolean;
}) {
  return (
    <div className={`bg-white px-6 py-5 sm:px-8 ${highlight ? "bg-[#FBF7ED]" : ""}`}>
      <p className="text-xs font-bold uppercase tracking-wider text-[#045B01]">{label}</p>
      <p className="mt-2 break-words text-lg font-extrabold text-[#470112]">{value || "Not available"}</p>
      {detail && <p className="mt-1 text-sm font-semibold text-[#6D542C]">{detail}</p>}
    </div>
  );
}
