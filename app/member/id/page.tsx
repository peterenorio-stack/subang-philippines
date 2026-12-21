import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import DigitalIdActions from "./DigitalIdActions";
import QrCredentialControls from "./QrCredentialControls";

export default async function MemberDigitalIdPage() {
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
  const { data: qrToken, error: qrTokenError } = await supabase.rpc("get_my_member_qr_token");
  if (qrTokenError || !qrToken) {
    throw new Error("Unable to prepare your secure membership QR code.");
  }

  const deploymentHost =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
      : process.env.VERCEL_URL;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (deploymentHost ? "https://" + deploymentHost : "http://localhost:3000");
  const qrValue = siteUrl.replace(/\/$/, "") + "/verify/member/" + qrToken;
  const qrCode = await QRCode.toDataURL(qrValue, {
    errorCorrectionLevel: "H",
    margin: 1,
    width: 360,
    color: {
      dark: "#470112",
      light: "#FFFFFF",
    },
  });

  const safeFilename = String(data.membership_number || "member")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");

  return (
    <main className="min-h-screen bg-[#faf7f2] print:min-h-0 print:bg-white">
      <header className="border-b border-[#470112]/10 bg-white print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/member" className="flex items-center gap-3 font-extrabold text-[#470112]">
            <img src="/assets/logo/subang-logo.png" alt="" className="h-10 w-10 object-contain" />
            <span>SUBANG PHILIPPINES</span>
          </Link>
          <form action="/member/logout" method="post">
            <button className="text-sm font-bold text-[#470112] underline">Sign out</button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:py-12 print:max-w-none print:px-0 print:py-0">
        <div className="mb-7 print:hidden">
          <Link href="/member" className="text-sm font-bold text-[#045B01] hover:underline">
            ← Back to dashboard
          </Link>
          <p className="mt-7 text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Member Portal</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#470112] sm:text-4xl">Digital Membership ID</h1>
          <p className="mt-2 text-sm leading-6 text-[#241b1d]/70">
            Your official Subang Philippines digital membership identification.
          </p>
        </div>

        <DigitalIdActions filename={`subang-membership-id-${safeFilename}.png`}>
          <section className="mx-auto max-w-3xl overflow-hidden border border-[#B28A3B]/50 bg-white shadow-sm print:max-w-none print:border print:shadow-none">
            <div className="flex items-center justify-between gap-4 bg-[#470112] px-6 py-5 text-white sm:px-8">
              <div className="flex items-center gap-3">
                <img src="/assets/logo/subang-logo.png" alt="Subang Philippines logo" className="h-14 w-14 rounded bg-white p-1 object-contain" />
                <div>
                  <p className="text-sm font-extrabold tracking-wide">SUBANG PHILIPPINES</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.18em] text-white/75">Live. Create. Inspire.</p>
                </div>
              </div>
              <span className="border border-[#D9BC79]/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#F4E5BD]">Member ID</span>
            </div>

            <div className="grid gap-7 px-6 py-7 sm:grid-cols-[1fr_190px] sm:items-center sm:px-8">
              <div>
                <div className="mb-5 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-[#B28A3B] bg-[#FBF7ED]">
                  {photoData?.signedUrl ? (
                    <img src={photoData.signedUrl} alt="Member profile photograph" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-2xl font-extrabold text-[#470112]">SP</span>
                  )}
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#8A641F]">Official Member</p>
                <h2 className="mt-2 break-words text-2xl font-extrabold leading-tight text-[#470112] sm:text-3xl">{displayName}</h2>
                {data.full_name && data.preferred_name && data.full_name !== data.preferred_name && (
                  <p className="mt-1 text-xs text-[#241b1d]/60">Registered name: {data.full_name}</p>
                )}

                <div className="mt-7 space-y-4">
                  <IdField label="Membership number" value={data.membership_number} />
                  <IdField label="Chapter" value={data.chapter_name} />
                  {data.founding_identifier?.code && (
                    <IdField
                      label="Founding identifier"
                      value={data.founding_identifier.code}
                      detail={data.founding_identifier.title}
                      gold
                    />
                  )}
                </div>
              </div>

              <div className="mx-auto w-full max-w-[190px] text-center">
                <div className="border border-[#470112]/10 bg-white p-3">
                  <img src={qrCode} alt="Secure QR code linking to Subang Philippines membership verification" className="mx-auto h-auto w-full" />
                </div>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#470112]">Scan to Verify Membership</p>
                <p className="mt-1 break-all text-[9px] text-[#241b1d]/55">Secure membership verification</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#B28A3B]/40 bg-[#FBF7ED] px-6 py-4 sm:px-8">
              <p className="text-[10px] font-semibold uppercase tracking-[.13em] text-[#6D542C]">Active membership</p>
              <p className="text-[10px] font-bold text-[#470112]">SUBANG PHILIPPINES</p>
            </div>
          </section>
        </DigitalIdActions>

        <p className="mx-auto mt-5 max-w-3xl text-xs leading-5 text-[#241b1d]/60 print:hidden">
          This QR code opens Subang Philippines’ membership verification page. It confirms whether the membership is currently active; it does not, by itself, record attendance or prove that the person presenting the ID is its rightful holder.
        </p>

        <QrCredentialControls />
      </div>
    </main>
  );
}

function IdField({
  label,
  value,
  detail,
  gold = false,
}: {
  label: string;
  value?: string | null;
  detail?: string | null;
  gold?: boolean;
}) {
  return (
    <div>
      <p className={`text-[10px] font-bold uppercase tracking-[.15em] ${gold ? "text-[#8A641F]" : "text-[#045B01]"}`}>{label}</p>
      <p className="mt-1 break-words text-base font-extrabold text-[#470112]">{value || "Not available"}</p>
      {detail && <p className="mt-0.5 text-xs font-semibold text-[#6D542C]">{detail}</p>}
    </div>
  );
}
