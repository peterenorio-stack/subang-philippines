import Link from "next/link";
import { redirect } from "next/navigation";
import AdminNavigation from "@/app/admin/AdminNavigation";
import { createClient } from "@/lib/supabase/server";
import NationalAppointmentsManager from "./NationalAppointmentsManager";
import AppointmentTerminationInbox from "./AppointmentTerminationInbox";

export default async function AppointmentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <AdminNavigation currentPath="/admin/appointments" />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Leadership and governance</p>
        <div className="mt-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#470112]">Appointments</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
            Manage national-level appointments and review appointment termination cases. Appointment authority and eligibility are verified by the database for every action.
          </p>
        </div>
        <NationalAppointmentsManager />
        <div className="mt-16 border-t border-[#470112]/10 pt-12">
          <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Governance safeguards</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Appointment termination</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#241b1d]/65">
            Review appointment termination cases you are authorized to access. Opening a case does not itself end an appointment or remove the officer’s access.
          </p>
          <AppointmentTerminationInbox />
        </div>
      </div>
    </main>
  );
}
