import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = {
  title: "Membership Verification | Subang Philippines",
  robots: { index: false, follow: false },
};

type VerificationResult = {
  valid?: boolean;
  status?: "active" | "inactive" | "not_found";
  membership_number?: string;
  member_name?: string;
  chapter_name?: string;
};

export default async function VerifyMemberQrPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_member_qr_token", {
    p_token: token,
  });
  const result = (error ? null : data) as VerificationResult | null;
  const isValid = result?.valid === true && result.status === "active";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf7f2] px-5 py-12">
      <section className="w-full max-w-lg overflow-hidden border border-[#B28A3B]/50 bg-white shadow-sm">
        <header className="flex items-center gap-3 bg-[#470112] px-6 py-5 text-white">
          <img src="/assets/logo/subang-logo.png" alt="" className="h-12 w-12 rounded bg-white p-1 object-contain" />
          <div>
            <p className="text-sm font-extrabold tracking-wide">SUBANG PHILIPPINES</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.18em] text-white/75">Membership verification</p>
          </div>
        </header>
        <div className="px-6 py-8 sm:px-8">
          <div className={"mb-5 inline-flex items-center gap-2 border px-3 py-2 text-xs font-extrabold uppercase tracking-wider " + (isValid ? "border-green-700/30 bg-green-50 text-green-800" : "border-red-700/30 bg-red-50 text-red-800")}>
            <span className={"h-2 w-2 rounded-full " + (isValid ? "bg-green-700" : "bg-red-700")} />
            {isValid ? "Active membership verified" : "Membership not verified"}
          </div>
          <h1 className="text-2xl font-extrabold text-[#470112]">
            {isValid ? "This membership is active." : "We could not verify an active membership."}
          </h1>
          {isValid && (
            <dl className="mt-7 space-y-4">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[.15em] text-[#045B01]">Member</dt>
                <dd className="mt-1 text-lg font-extrabold text-[#470112]">{result?.member_name}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[.15em] text-[#045B01]">Membership number</dt>
                <dd className="mt-1 font-bold text-[#470112]">{result?.membership_number}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[.15em] text-[#045B01]">Chapter</dt>
                <dd className="mt-1 font-semibold text-[#470112]">{result?.chapter_name}</dd>
              </div>
            </dl>
          )}
          <p className="mt-7 border-t border-[#470112]/10 pt-5 text-xs leading-5 text-[#241b1d]/65">
            This page checks the membership record against Subang Philippines’ database. Verification confirms membership status only. It does not record event attendance or independently establish the identity of the person presenting the ID.
          </p>
          <Link href="/" className="mt-6 inline-block text-sm font-bold text-[#045B01] hover:underline">
            Visit Subang Philippines
          </Link>
        </div>
      </section>
    </main>
  );
}
