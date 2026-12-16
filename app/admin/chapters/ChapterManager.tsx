"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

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

type ChapterDirectoryRow = {
  chapter_id: string;
  chapter_code: string;
  chapter_name: string;
  chapter_type: string;
  chapter_level: string;
  city_classification: string | null;
  geographic_psgc_code: string;
  geographic_name: string;
  parent_unit_id: string;
  parent_unit_name: string;
  is_active: boolean;
  officer_name: string | null;
  position_title: string | null;
  appointment_status: string | null;
};

type InactiveChapter = {
  id: string;
  code: string;
  name: string;
  chapter_level: string;
  geographic_psgc_code: string;
  parent_id: string;
};

type Option = {
  option_type: "parent" | "geography";
  id: string | null;
  code: string | null;
  name: string;
  unit_type: string | null;
  psgc_code: string | null;
  parent_psgc_code: string | null;
  geographic_level: string | null;
  city_classification: string | null;
};

type AppointmentOption = {
  option_type: "person" | "position";
  id: string;
  label: string;
};

type FormState = {
  id: string | null;
  name: string;
  code: string;
  chapterType: "community" | "university_school";
  level: "provincial" | "city" | "municipal" | "university_school";
  parentId: string;
  geographyCode: string;
  cityClass: string;
};

function localDateInputValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

const emptyForm: FormState = {
  id: null, name: "", code: "", chapterType: "community",
  level: "provincial", parentId: "", geographyCode: "", cityClass: "",
};

const levels = [
  { value: "provincial", label: "Provincial chapter" },
  { value: "city", label: "City chapter" },
  { value: "municipal", label: "Municipal chapter" },
  { value: "university_school", label: "University / School chapter" },
] as const;

const levelLabels: Record<string, string> = {
  university_school: "University / School",
  provincial: "Provincial",
  city: "City",
  municipal: "Municipal",
};

export default function ChapterManager() {
  const supabase = useMemo(() => createClient(), []);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [options, setOptions] = useState<Option[]>([]);
  const [inactiveChapters, setInactiveChapters] = useState<InactiveChapter[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [appointmentChapter, setAppointmentChapter] = useState<Chapter | null>(null);
  const [appointmentOptions, setAppointmentOptions] = useState<AppointmentOption[]>([]);
  const [appointmentPersonId, setAppointmentPersonId] = useState("");
  const [appointmentPositionId, setAppointmentPositionId] = useState("");
  const [appointmentStartsOn, setAppointmentStartsOn] = useState("");
  const [appointmentEndsOn, setAppointmentEndsOn] = useState("");
  const [appointmentNote, setAppointmentNote] = useState("");
  const [appointmentLoading, setAppointmentLoading] = useState(false);
  const [appointmentSaving, setAppointmentSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    setError("");
    const [directoryResult, inactiveResult] = await Promise.all([
      supabase.rpc("get_chapter_directory"),
      supabase.rpc("get_inactive_chapters_for_management"),
    ]);

    // PostgREST may cap a single response at 1,000 rows. Fetch every
    // chapter-management option in pages so the full PSGC list is available.
    const optionPageSize = 1000;
    const optionRows: Option[] = [];
    let optionOffset = 0;
    let optionsError: { message: string } | null = null;
    while (true) {
      const pageResult = await supabase
        .rpc("get_chapter_management_options")
        .range(optionOffset, optionOffset + optionPageSize - 1);
      if (pageResult.error) {
        optionsError = pageResult.error;
        break;
      }
      const page = (pageResult.data ?? []) as Option[];
      optionRows.push(...page);
      if (page.length < optionPageSize) break;
      optionOffset += optionPageSize;
    }
    if (directoryResult.error) {
      setError(directoryResult.error.message);
      setLoading(false);
      return;
    }
    if (optionsError) {
      setError("Chapter options are not available yet. The database setup step is required before this screen can register or edit chapters. " + optionsError.message);
      setChapters(((directoryResult.data ?? []) as ChapterDirectoryRow[]).map(row => ({
        id: row.chapter_id,
        code: row.chapter_code,
        name: row.chapter_name,
        chapter_type: row.chapter_type,
        chapter_level: row.chapter_level,
        city_classification: row.city_classification,
        geographic_psgc_code: row.geographic_psgc_code,
        geographic_name: row.geographic_name,
        parent_id: row.parent_unit_id,
        parent_name: row.parent_unit_name,
        is_active: row.is_active,
        officer_name: row.officer_name,
        position_name: row.position_title,
        appointment_status: row.appointment_status,
      })));
      setLoading(false);
      return;
    }
    if (inactiveResult.error) {
      setError("The inactive chapter recovery list could not be loaded. Apply the latest chapter management database setup. " + inactiveResult.error.message);
    }
    setChapters(((directoryResult.data ?? []) as ChapterDirectoryRow[]).map(row => ({
        id: row.chapter_id,
        code: row.chapter_code,
        name: row.chapter_name,
        chapter_type: row.chapter_type,
        chapter_level: row.chapter_level,
        city_classification: row.city_classification,
        geographic_psgc_code: row.geographic_psgc_code,
        geographic_name: row.geographic_name,
        parent_id: row.parent_unit_id,
        parent_name: row.parent_unit_name,
        is_active: row.is_active,
        officer_name: row.officer_name,
        position_name: row.position_title,
        appointment_status: row.appointment_status,
      })));
    setOptions(optionRows);
    setInactiveChapters((inactiveResult.data ?? []) as InactiveChapter[]);
    setLoading(false);
  }

  useEffect(() => { void loadData(); }, []);

  const parentOptions = options.filter((o): o is Option & { id: string } =>
    o.option_type === "parent" && o.id !== null
  );
  const geographyOptions = options.filter((o): o is Option & { psgc_code: string } =>
    o.option_type === "geography" && o.psgc_code !== null
  );
  const selectedParent = parentOptions.find(o => o.id === form.parentId);
  const expectedGeographies = geographyOptions.filter(o => {
    const matchesLevel = form.level === "provincial" ? o.geographic_level === "province" :
      form.level === "city" ? o.geographic_level === "city" :
      form.level === "municipal" ? o.geographic_level === "municipality" :
      o.geographic_level === "city" || o.geographic_level === "municipality";
    const parentGeographyCode = selectedParent?.psgc_code;
    return matchesLevel && (!parentGeographyCode || o.parent_psgc_code === parentGeographyCode);
  });

  function openCreate() {
    setForm(emptyForm);
    setNotice("");
    setError("");
    setShowForm(true);
  }

  function openEdit(chapter: Chapter) {
    setForm({
      id: chapter.id,
      name: chapter.name,
      code: chapter.code,
      chapterType: chapter.chapter_type as FormState["chapterType"],
      level: chapter.chapter_level as FormState["level"],
      parentId: chapter.parent_id,
      geographyCode: chapter.geographic_psgc_code,
      cityClass: chapter.city_classification ?? "",
    });
    setNotice("");
    setError("");
    setShowForm(true);
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function onLevelChange(value: FormState["level"]) {
    const chapterType = value === "university_school" ? "university_school" : "community";
    setForm(current => ({
      ...current,
      level: value,
      chapterType,
      geographyCode: "",
      cityClass: "",
      code: current.id ? current.code : "",
    }));
  }

  const selectedGeography = geographyOptions.find(o => o.psgc_code === form.geographyCode);
  const suggestedCode = form.level === "provincial" ? "CH-PROV-" :
    form.level === "city" ? "CH-CITY-" :
    form.level === "municipal" ? "CH-MUN-" : "CH-US-";

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const args = {
      p_name: form.name.trim(),
      p_parent_id: form.parentId,
      p_geographic_psgc_code: form.geographyCode,
      ...(form.level === "city" ? { p_city_classification: form.cityClass || selectedGeography?.city_classification || null } : {}),
    };
    const result = form.id
      ? await supabase.rpc("update_chapter", { p_chapter_id: form.id, ...args })
      : await supabase.rpc("register_chapter", {
          p_code: form.code.trim().toUpperCase(),
          ...args,
          p_chapter_type: form.chapterType,
          p_chapter_level: form.level,
        });
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setNotice(form.id ? "Chapter details updated." : "Chapter registered successfully.");
    setShowForm(false);
    setForm(emptyForm);
    await loadData();
  }

  async function openAppointments(chapter: Chapter) {
    setError("");
    setNotice("");
    setAppointmentLoading(true);
    setAppointmentChapter(chapter);
    setAppointmentOptions([]);
    setAppointmentPersonId("");
    setAppointmentPositionId("");
    setAppointmentStartsOn("");
    setAppointmentEndsOn("");
    setAppointmentNote("");
    const result = await supabase.rpc("get_chapter_appointment_options", {
      p_chapter_id: chapter.id,
    });
    setAppointmentLoading(false);
    if (result.error) {
      setAppointmentChapter(null);
      setError(result.error.message);
      return;
    }
    setAppointmentOptions((result.data ?? []) as AppointmentOption[]);
  }

  async function submitAppointment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!appointmentChapter) return;
    setAppointmentSaving(true);
    setError("");
    setNotice("");
    const result = await supabase.rpc("appoint_officer", {
      p_person_id: appointmentPersonId,
      p_position_id: appointmentPositionId,
      p_scope_unit_id: appointmentChapter.id,
      p_starts_on: appointmentStartsOn,
      p_ends_on: appointmentEndsOn || null,
      p_appointment_note: appointmentNote.trim() || null,
    });
    setAppointmentSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setNotice("Appointment submitted successfully. Its status follows the selected start date.");
    setAppointmentChapter(null);
    await loadData();
  }

  async function reactivate(chapter: InactiveChapter) {
    const reason = window.prompt("Enter the reason for reactivating " + chapter.name + ". This will be recorded in the audit log.");
    if (reason === null) return;
    if (!reason.trim()) {
      setError("A reason is required. The chapter was not reactivated.");
      return;
    }
    setError("");
    setNotice("");
    const result = await supabase.rpc("reactivate_chapter", {
      p_chapter_id: chapter.id,
      p_reason: reason.trim(),
    });
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setNotice(chapter.name + " has been reactivated.");
    await loadData();
  }

  async function deactivate(chapter: Chapter) {
    const reason = window.prompt("Enter the reason for deactivating " + chapter.name + ". This will be recorded in the audit log.");
    if (reason === null) return;
    if (!reason.trim()) {
      setError("A reason is required. The chapter was not deactivated.");
      return;
    }
    setError("");
    setNotice("");
    const result = await supabase.rpc("deactivate_chapter", {
      p_chapter_id: chapter.id,
      p_reason: reason.trim(),
    });
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setNotice(chapter.name + " has been deactivated.");
    await loadData();
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[#241b1d]/55">Active chapter records visible to your account</p>
          <p className="mt-1 text-2xl font-extrabold text-[#470112]">{chapters.length} <span className="text-sm font-semibold text-[#241b1d]/55">active chapters</span></p>
        </div>
        <button onClick={openCreate} disabled={parentOptions.length === 0 || geographyOptions.length === 0} className="bg-[#470112] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#00619F] disabled:cursor-not-allowed disabled:opacity-40">+ Register a chapter</button>
      </div>

      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{notice}</p>}
      {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      {showForm && (
        <section className="mt-7 border border-[#470112]/15 bg-white p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Chapter registry</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">{form.id ? "Edit chapter" : "Register a chapter"}</h2>
            </div>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm font-bold text-[#470112]">Close ✕</button>
          </div>
          <form onSubmit={handleSave} className="mt-7 grid gap-5 md:grid-cols-2">
            <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
              Chapter level
              <select disabled={!!form.id} value={form.level} onChange={e => onLevelChange(e.target.value as FormState["level"])} className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal">
                {levels.map(level => <option key={level.value} value={level.value}>{level.label}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
              Official chapter name
              <input required maxLength={160} value={form.name} onChange={e => updateField("name", e.target.value)} placeholder="e.g. Subang Philippines - Siquijor Provincial Chapter" className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
            </label>
            {!form.id && <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
              Chapter code
              <input required maxLength={80} value={form.code} onChange={e => updateField("code", e.target.value.toUpperCase())} placeholder={form.level === "university_school" ? "CH-US-CTU-BARILI" : suggestedCode + (form.geographyCode || "PSGC")} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-mono text-sm font-normal uppercase" />
              <span className="mt-1 block text-xs font-normal text-[#241b1d]/50">Use the required prefix {suggestedCode}. The code must be unique.</span>
            </label>}
            <label className="block text-sm font-bold text-[#241b1d]">
              Parent organizational unit
              <select required value={form.parentId} onChange={e => setForm(current => ({ ...current, parentId: e.target.value, geographyCode: "" }))} className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal">
                <option value="">Select parent unit</option>
                {parentOptions.map(parent => <option key={parent.id} value={parent.id}>{parent.name} · {parent.code}</option>)}
              </select>
              <span className="mt-1 block text-xs font-normal text-[#241b1d]/50">Select the parent first. Geographic choices will be limited to its province or area.</span>
            </label>
            <label className="block text-sm font-bold text-[#241b1d]">
              Geographic assignment
              <select required value={form.geographyCode} onChange={e => {
                const geo = geographyOptions.find(o => o.psgc_code === e.target.value);
                setForm(current => ({ ...current, geographyCode: e.target.value, cityClass: geo?.city_classification ?? "" }));
              }} className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal">
                <option value="">Select {form.level === "provincial" ? "province" : form.level === "city" ? "city" : form.level === "municipal" ? "municipality" : "school location"}</option>
                {expectedGeographies.map(geo => <option key={geo.psgc_code} value={geo.psgc_code}>{geo.name} ({geo.psgc_code})</option>)}
              </select>
            </label>
            {form.level === "city" && (
              <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
                City classification
                <select required value={form.cityClass} onChange={e => updateField("cityClass", e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal">
                  <option value="">Select classification</option>
                  <option value="component_city">Component city</option>
                  <option value="highly_urbanized_city">Highly urbanized city</option>
                  <option value="independent_component_city">Independent component city</option>
                </select>
              </label>
            )}
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button disabled={saving} className="bg-[#470112] px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60">{saving ? "Saving…" : form.id ? "Save changes" : "Register chapter"}</button>
              <button type="button" onClick={() => setShowForm(false)} className="border border-[#470112]/20 px-6 py-3 text-sm font-bold text-[#470112]">Cancel</button>
            </div>
          </form>
        </section>
      )}

      {appointmentChapter && (
        <section className="mt-7 border border-[#00619F]/20 bg-white p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#00619F]">Chapter appointments</p>
              <h2 className="mt-2 text-xl font-extrabold text-[#470112]">{appointmentChapter.name}</h2>
              <p className="mt-1 text-sm text-[#241b1d]/55">Appoint the chapter's designated head or an authorized chapter officer.</p>
            </div>
            <button type="button" onClick={() => setAppointmentChapter(null)} className="text-sm font-bold text-[#470112]">Close ✕</button>
          </div>
          {appointmentLoading ? (
            <p className="mt-6 text-sm text-[#241b1d]/55">Loading authorized appointment options…</p>
          ) : (
            <form onSubmit={submitAppointment} className="mt-6 grid gap-5 md:grid-cols-2">
              <label className="block text-sm font-bold text-[#241b1d]">
                Person
                <select required value={appointmentPersonId} onChange={e => setAppointmentPersonId(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal">
                  <option value="">Select an active person</option>
                  {appointmentOptions.filter(option => option.option_type === "person").map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
              </label>
              <label className="block text-sm font-bold text-[#241b1d]">
                Appointment role
                <select required value={appointmentPositionId} onChange={e => setAppointmentPositionId(e.target.value)} className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal">
                  <option value="">Select an appointment role</option>
                  <optgroup label="Chapter leadership">
                    {appointmentOptions.filter(option => option.option_type === "position" && option.label === ({ university_school: "Executive President", provincial: "Provincial Director", city: "City Director", municipal: "Municipal Director" }[appointmentChapter.chapter_level])).map(option => <option key={option.id} value={option.id}>{option.label} · Chapter head</option>)}
                  </optgroup>
                  <optgroup label="Other chapter officers">
                    {appointmentOptions.filter(option => option.option_type === "position" && option.label !== ({ university_school: "Executive President", provincial: "Provincial Director", city: "City Director", municipal: "Municipal Director" }[appointmentChapter.chapter_level])).map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                  </optgroup>
                </select>
                <span className="mt-1 block text-xs font-normal text-[#241b1d]/55">The chapter head leads the chapter. Other officers carry their designated functional responsibilities. Available roles depend on the chapter type and your appointment authority.</span>
              </label>
              <label className="block text-sm font-bold text-[#241b1d]">
                Start date
                <input required type="date" min={localDateInputValue()} value={appointmentStartsOn} onChange={e => setAppointmentStartsOn(e.target.value)} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
              </label>
              <label className="block text-sm font-bold text-[#241b1d]">
                End date <span className="font-normal text-[#241b1d]/50">(optional)</span>
                <input type="date" min={appointmentStartsOn || undefined} value={appointmentEndsOn} onChange={e => setAppointmentEndsOn(e.target.value)} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
              </label>
              <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
                Appointment note <span className="font-normal text-[#241b1d]/50">(optional)</span>
                <textarea maxLength={2000} rows={3} value={appointmentNote} onChange={e => setAppointmentNote(e.target.value)} placeholder="Add the appointment reference or relevant remarks." className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
              </label>
              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button disabled={appointmentSaving || appointmentOptions.length === 0} className="bg-[#470112] px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60">{appointmentSaving ? "Submitting…" : "Submit appointment"}</button>
                <button type="button" onClick={() => setAppointmentChapter(null)} className="border border-[#470112]/20 px-6 py-3 text-sm font-bold text-[#470112]">Cancel</button>
              </div>
            </form>
          )}
        </section>
      )}

      {loading ? <p className="mt-8 text-sm text-[#241b1d]/55">Loading chapter records…</p> :
        chapters.length === 0 ? (
          <div className="mt-8 border border-dashed border-[#470112]/20 bg-white p-10 text-center">
            <h2 className="text-xl font-extrabold text-[#470112]">No active chapters yet</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#241b1d]/60">Register the first chapter when the database options are configured and your account has organization.manage permission.</p>
          </div>
        ) : (
          <div className="mt-7 overflow-x-auto border border-[#470112]/10 bg-white">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-[#470112] text-white"><tr>{["Chapter","Level","Location","Parent unit","Chapter officer","Actions"].map(label => <th key={label} className="px-5 py-4 font-bold">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-[#470112]/10">
                {chapters.map(chapter => <tr key={chapter.id} className="hover:bg-[#faf7f2]">
                  <td className="px-5 py-4"><p className="font-extrabold text-[#470112]">{chapter.name}</p><p className="mt-1 text-xs text-[#241b1d]/50">{chapter.code}</p></td>
                  <td className="px-5 py-4">{levelLabels[chapter.chapter_level] ?? chapter.chapter_level}</td>
                  <td className="px-5 py-4">{chapter.geographic_name}<p className="mt-1 text-xs text-[#241b1d]/50">{chapter.geographic_psgc_code}</p></td>
                  <td className="px-5 py-4">{chapter.parent_name}</td>
                  <td className="px-5 py-4">{chapter.officer_name ?? "Not assigned"}{chapter.position_name && <p className="mt-1 text-xs text-[#241b1d]/50">{chapter.position_name}</p>}</td>
                  <td className="px-5 py-4"><div className="flex flex-wrap gap-2"><button onClick={() => void openAppointments(chapter)} className="border border-[#00619F]/25 px-3 py-2 text-xs font-bold text-[#00619F]">Manage officers</button><button onClick={() => openEdit(chapter)} className="border border-[#470112]/20 px-3 py-2 text-xs font-bold text-[#470112]">Edit</button><button onClick={() => void deactivate(chapter)} className="border border-red-200 px-3 py-2 text-xs font-bold text-red-700">Deactivate</button></div></td>
                </tr>)}
              </tbody>
            </table>
          </div>
        )}
      {inactiveChapters.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-extrabold text-[#470112]">Inactive chapters</h2>
          <p className="mt-2 text-sm text-[#241b1d]/55">These chapters can be restored by an authorized organization manager. The database rechecks their hierarchy and prevents duplicate active assignments.</p>
          <div className="mt-4 divide-y divide-[#470112]/10 border border-[#470112]/10 bg-white">
            {inactiveChapters.map(chapter => (
              <div key={chapter.id} className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div><p className="font-bold text-[#470112]">{chapter.name}</p><p className="mt-1 text-xs text-[#241b1d]/50">{chapter.code} · {levelLabels[chapter.chapter_level] ?? chapter.chapter_level} · {chapter.geographic_psgc_code}</p></div>
                <button onClick={() => void reactivate(chapter)} className="w-fit border border-[#045B01]/25 px-4 py-2 text-xs font-extrabold text-[#045B01]">Reactivate</button>
              </div>
            ))}
          </div>
        </section>
      )}
      <p className="mt-8 text-xs text-[#241b1d]/45">Changes are submitted through permission-checked database functions and recorded in the organizational audit trail where applicable.</p>
    </div>
  );
}
