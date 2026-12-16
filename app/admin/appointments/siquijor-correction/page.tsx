import Link from "next/link";
import { redirect } from "next/navigation";
import AdminNavigation from "@/app/admin/AdminNavigation";
import { createClient } from "@/lib/supabase/server";
import SiquijorAppointmentCorrection from "./SiquijorAppointmentCorrection";

export default async function SiquijorAppointmentCorrectionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">
            SUBANG PHILIPPINES
          </Link>
          <AdminNavigation currentPath="/admin/appointments" />
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-12">
        <Link
          href="/admin/appointments"
          className="text-sm font-bold text-[#00619F] hover:underline"
        >
          ← Back to appointments
        </Link>
        <p className="mt-8 text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">
          Leadership and governance
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#470112]">
          Appointment record correction
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
          This page is for the specific, previously reviewed correction of the
          Siquijor chapter appointment. The database enforces National Executive
          President authorization; signing in alone does not grant permission.
        </p>

        <SiquijorAppointmentCorrection />
      </div>
    </main>
  );
}
