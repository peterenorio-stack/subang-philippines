import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Chapter = {
  id: string;
  code: string;
  name: string;
  chapter_type: string;
  chapter_level: string;
  city_classification: string | null;
  geographic_psgc_code: string;
  geographic_name: string;
  parent_id: string;
  parent_name: string;
  is_active: boolean;
  officer_name: string | null;
  position_name: string | null;
  appointment_status: string | null;
};

const levelLabels: Record<string, string> = {
  university_school: "University / School",
  provincial: "Provincial",
  city: "City",
  municipal: "Municipal",
};

export default async function ChapterDirectoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data, error } = await supabase.rpc("get_chapter_directory");
  const chapters = (data ?? []) as Chapter[];

  return (
    <main className="min-h-screen bg-[#faf7f2]">
      <header className="border-b border-[#470112]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="font-extrabold text-[#470112]">SUBANG PHILIPPINES</Link>
          <form action="/admin/logout" method="post"><button className="text-sm font-bold text-[#470112] hover:text-[#00619F]">Sign out</button></form>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#045B01]">Organization management</p>
        <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#470112]">Chapter directory</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#241b1d]/65">View Subang chapters and their organizational placement. Available records are limited by your assigned organization.view permission.</p>
          </div>
          <span className="inline-flex w-fit items-center bg-[#470112]/5 px-4 py-2 text-sm font-bold text-[#470112]">{chapters.length} active {chapters.length === 1 ? "chapter" : "chapters"}</span>
        </div>
        {error ? (
          <div role="alert" className="mt-8 border border-red-200 bg-white p-6 text-sm leading-6 text-red-800">
            <strong>Unable to load the chapter directory.</strong>
            <p className="mt-1">Your account may not have organization.view permission at a chapter scope, or the database request failed. Please contact the system administrator if you believe you should have access.</p>
          </div>
        ) : chapters.length === 0 ? (
          <div className="mt-8 border border-dashed border-[#470112]/20 bg-white p-10 text-center">
            <h2 className="text-xl font-extrabold text-[#470112]">No chapters to display yet</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#241b1d]/60">There are currently no active chapter records visible to your account. Chapter registration tools will be enabled after the directory read and authorization flow are verified.</p>
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto border border-[#470112]/10 bg-white">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#470112] text-white"><tr>{["Chapter","Level","Location","Parent unit","Chapter officer"].map(label => <th key={label} className="px-5 py-4 font-bold">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-[#470112]/10">
                {chapters.map(chapter => <tr key={chapter.id} className="hover:bg-[#faf7f2]">
                  <td className="px-5 py-4"><p className="font-extrabold text-[#470112]">{chapter.name}</p><p className="mt-1 text-xs text-[#241b1d]/50">{chapter.code}</p></td>
                  <td className="px-5 py-4">{levelLabels[chapter.chapter_level] ?? chapter.chapter_level}</td>
                  <td className="px-5 py-4">{chapter.geographic_name}<p className="mt-1 text-xs text-[#241b1d]/50">{chapter.geographic_psgc_code}</p></td>
                  <td className="px-5 py-4">{chapter.parent_name}</td>
                  <td className="px-5 py-4">{chapter.officer_name ?? "Not assigned"}{chapter.position_name && <p className="mt-1 text-xs text-[#241b1d]/50">{chapter.position_name}</p>}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-8 text-xs text-[#241b1d]/45">Subang Philippines · Internal organizational directory</p>
      </div>
    </main>
  );
}
