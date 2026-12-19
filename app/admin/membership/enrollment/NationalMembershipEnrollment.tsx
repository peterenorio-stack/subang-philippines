"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Chapter = { chapter_id: string; chapter_code: string; chapter_name: string; chapter_level: string };
type Person = { person_id: string; full_name: string; preferred_name: string | null; existing_membership_number?: string | null };
type EnrollmentResult = { membership_id: string; membership_number: string; person_id: string; enrollment_id: string };

function manilaToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return parts;
}

function pretty(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function NationalMembershipEnrollment() {
  const supabase = useMemo(() => createClient(), []);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterId, setChapterId] = useState("");
  const [enrollmentType, setEnrollmentType] = useState<"legacy" | "direct">("legacy");
  const [personMode, setPersonMode] = useState<"existing" | "new">("existing");
  const [searchText, setSearchText] = useState("");
  const [people, setPeople] = useState<Person[]>([]);
  const [personId, setPersonId] = useState("");
  const [fullName, setFullName] = useState("");
  const [preferredName, setPreferredName] = useState("");
  const [checkedForDuplicates, setCheckedForDuplicates] = useState(false);
  const [confirmDistinctPerson, setConfirmDistinctPerson] = useState(false);
  const [effectiveDate, setEffectiveDate] = useState(manilaToday());
  const [category, setCategory] = useState("Regular");
  const [reason, setReason] = useState("");
  const [historicalDetails, setHistoricalDetails] = useState("{}");
  const [confirmed, setConfirmed] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<EnrollmentResult | null>(null);

  const loadChapters = useCallback(async () => {
    setLoadingOptions(true);
    setError("");
    const response = await supabase.rpc("get_national_membership_enrollment_chapters");
    if (response.error) {
      setError(response.error.message);
      setChapters([]);
    } else {
      const options = (response.data ?? []) as Chapter[];
      setChapters(options);
      setChapterId(current => options.some(item => item.chapter_id === current) ? current : (options[0]?.chapter_id ?? ""));
    }
    setLoadingOptions(false);
  }, [supabase]);

  useEffect(() => { void loadChapters(); }, [loadChapters]);

  async function searchPeople() {
    setSearching(true);
    setError("");
    setPersonId("");
    const response = await supabase.rpc("search_people_for_membership_enrollment", {
      p_search: searchText.trim(),
      p_limit: 20,
    });
    setSearching(false);
    if (response.error) {
      setError(response.error.message);
      setPeople([]);
    } else {
      setPeople((response.data ?? []) as Person[]);
    }
  }

  async function checkPossibleDuplicates() {
    if (fullName.trim().length < 2) {
      setError("Enter the person's full name before checking existing records.");
      return;
    }
    setSearching(true);
    setError("");
    setCheckedForDuplicates(false);
    setConfirmDistinctPerson(false);
    const response = await supabase.rpc("search_all_people_for_membership_enrollment", {
      p_search: fullName.trim(),
      p_limit: 20,
    });
    setSearching(false);
    if (response.error) {
      setError(response.error.message);
      setPeople([]);
      return;
    }
    setPeople((response.data ?? []) as Person[]);
    setCheckedForDuplicates(true);
  }

  async function submitEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    if (!confirmed) {
      setError("Please confirm that the enrollment details and authority have been reviewed.");
      return;
    }
    if (personMode === "existing" && !personId) {
      setError("Search for and select an existing person first.");
      return;
    }
    if (personMode === "new" && !fullName.trim()) {
      setError("Enter the person's full name.");
      return;
    }
    if (personMode === "new" && !checkedForDuplicates) {
      setError("Check existing person records before creating a new person record.");
      return;
    }
    if (personMode === "new" && !confirmDistinctPerson) {
      setError("Confirm that you reviewed the possible matches and that this is a distinct person.");
      return;
    }
    let parsedHistorical: Record<string, unknown>;
    try {
      const parsed = JSON.parse(historicalDetails);
      if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") {
        throw new Error("Historical details must be a JSON object.");
      }
      parsedHistorical = parsed as Record<string, unknown>;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Historical details JSON is invalid.");
      return;
    }

    setSubmitting(true);
    const response = await supabase.rpc("enroll_membership_direct", {
      p_enrollment_type: enrollmentType,
      p_chapter_unit_id: chapterId,
      p_effective_membership_date: effectiveDate,
      p_membership_category: category.trim(),
      p_reason: reason.trim(),
      p_person_id: personMode === "existing" ? personId : null,
      p_full_name: personMode === "new" ? fullName.trim() : null,
      p_preferred_name: personMode === "new" ? (preferredName.trim() || null) : null,
      p_historical_details: parsedHistorical,
    });
    setSubmitting(false);
    if (response.error) {
      setError(response.error.message);
      return;
    }
    const row = Array.isArray(response.data) ? response.data[0] : response.data;
    if (!row) {
      setError("The database returned no enrollment result. Please refresh and verify the register before trying again.");
      return;
    }
    setResult(row as EnrollmentResult);
    setConfirmed(false);
  }

  return <div className="mt-8 space-y-6">
    <div className="border border-[#470112]/10 bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#045B01]">President-authorized workspace</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Enroll a member</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#241b1d]/65">Use this separate pathway to digitize a pre-existing member or enroll a person directly in an exceptional circumstance. It does not create or bypass a membership application; the authority check is enforced by Supabase.</p>
        </div>
        <button type="button" onClick={() => void loadChapters()} disabled={loadingOptions} className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50">{loadingOptions ? "Refreshing…" : "Refresh chapters"}</button>
      </div>
    </div>

    {error && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

    {result && <section role="status" className="border border-[#045B01]/20 bg-white p-5">
      <p className="text-xs font-extrabold uppercase tracking-[.15em] text-[#045B01]">Enrollment recorded</p>
      <h3 className="mt-2 text-2xl font-extrabold text-[#470112]">{result.membership_number}</h3>
      <p className="mt-2 text-sm text-[#241b1d]/65">The database recorded the membership, enrollment provenance, initial chapter assignment, membership event, and audit entry. Please retain the official membership number.</p>
      <button type="button" onClick={() => { setResult(null); setPersonId(""); setSearchText(""); setPeople([]); setFullName(""); setPreferredName(""); setReason(""); setHistoricalDetails("{}"); setConfirmed(false); }} className="mt-4 border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112]">Start another enrollment</button>
    </section>}

    <form onSubmit={submitEnrollment} className="border border-[#470112]/10 bg-white p-5 md:p-7">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-bold text-[#241b1d]">Enrollment pathway
          <select value={enrollmentType} onChange={e => setEnrollmentType(e.target.value as "legacy" | "direct")} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal">
            <option value="legacy">Legacy member (already a member)</option>
            <option value="direct">Exceptional direct enrollment (new member)</option>
          </select>
        </label>
        <label className="text-sm font-bold text-[#241b1d]">Chapter assignment
          <select value={chapterId} onChange={e => setChapterId(e.target.value)} required disabled={loadingOptions || !chapters.length} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal">
            {!chapters.length && <option value="">{loadingOptions ? "Loading chapters…" : "No eligible chapters available"}</option>}
            {chapters.map(chapter => <option key={chapter.chapter_id} value={chapter.chapter_id}>{chapter.chapter_name} · {chapter.chapter_code}</option>)}
          </select>
        </label>
        <label className="text-sm font-bold text-[#241b1d]">Person record
          <select value={personMode} onChange={e => { setPersonMode(e.target.value as "existing" | "new"); setPersonId(""); setPeople([]); }} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal">
            <option value="existing">Select an existing person record</option>
            <option value="new">Create a new person record</option>
          </select>
        </label>
        <label className="text-sm font-bold text-[#241b1d]">Effective membership date
          <input type="date" value={effectiveDate} onChange={e => setEffectiveDate(e.target.value)} max={manilaToday()} required className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
        </label>
        <label className="text-sm font-bold text-[#241b1d]">Membership category
          <input value={category} onChange={e => setCategory(e.target.value)} required maxLength={100} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
        </label>
        {personMode === "existing" ? <div className="md:col-span-2">
          <label className="block text-sm font-bold text-[#241b1d]">Find person by full name
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input value={searchText} onChange={e => setSearchText(e.target.value)} minLength={2} placeholder="Type at least two characters" className="w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
              <button type="button" onClick={() => void searchPeople()} disabled={searching || searchText.trim().length < 2} className="shrink-0 bg-[#00619F] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{searching ? "Searching…" : "Search people"}</button>
            </div>
          </label>
          {people.length > 0 && <label className="mt-3 block text-sm font-bold text-[#241b1d]">Matching person
            <select value={personId} onChange={e => setPersonId(e.target.value)} required className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal">
              <option value="">Select the correct person…</option>
              {people.map(person => <option key={person.person_id} value={person.person_id}>{person.full_name}{person.preferred_name ? " · " + person.preferred_name : ""}</option>)}
            </select>
          </label>}
          {people.length === 0 && searchText.trim().length >= 2 && !searching && <p className="mt-3 text-xs text-[#241b1d]/55">No eligible person results yet. Search to refresh the results or create a new person record if appropriate.</p>}
        </div> : <>
          <label className="text-sm font-bold text-[#241b1d]">Full name
            <input value={fullName} onChange={e => { setFullName(e.target.value); setCheckedForDuplicates(false); setConfirmDistinctPerson(false); setPeople([]); }} required maxLength={200} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
            <button type="button" onClick={() => void checkPossibleDuplicates()} disabled={searching || fullName.trim().length < 2} className="mt-2 border border-[#00619F]/30 px-4 py-2 text-xs font-bold text-[#00619F] disabled:opacity-50">{searching ? "Checking records…" : "Check existing person records"}</button>
            {checkedForDuplicates && <div className="mt-3 border border-[#B28A3B]/35 bg-[#FBF7ED] p-3 text-xs leading-5 text-[#241b1d]/70">
              {people.length > 0 ? (
                <>
                  <p className="font-bold text-[#470112]">Possible existing records found</p>
                  <ul className="mt-2 list-disc pl-5">{people.map(person => <li key={person.person_id}>{person.full_name}{person.preferred_name ? ` · ${person.preferred_name}` : ""}{person.existing_membership_number ? ` · already enrolled: ${person.existing_membership_number}` : " · no membership linked"}</li>)}</ul>
                  {people.some(person => !person.existing_membership_number) && (
                    <button type="button" onClick={() => { setPeople(current => current.filter(person => !person.existing_membership_number)); setPersonMode("existing"); }} className="mt-3 font-bold text-[#00619F] underline">Use an existing un-enrolled person record instead</button>
                  )}
                  {people.every(person => Boolean(person.existing_membership_number)) && (
                    <p className="mt-3 font-semibold text-[#7A571B]">All listed matches already have membership numbers. Do not enroll the same person again. Create a new record only if the new person is genuinely different.</p>
                  )}
                </>
              ) : <p>No matching un-enrolled person records were found in the current register.</p>}
            </div>}
            <label className="mt-3 flex items-start gap-2 text-xs font-normal leading-5 text-[#241b1d]/70">
              <input type="checkbox" checked={confirmDistinctPerson} onChange={e => setConfirmDistinctPerson(e.target.checked)} disabled={!checkedForDuplicates} className="mt-1" />
              <span>I reviewed the possible matches and confirm this is a distinct person, not an existing Subang person record.</span>
            </label>
          </label>
          <label className="text-sm font-bold text-[#241b1d]">Preferred name (optional)
            <input value={preferredName} onChange={e => setPreferredName(e.target.value)} maxLength={100} className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
          </label>
        </>}
        <label className="text-sm font-bold text-[#241b1d] md:col-span-2">Reason / authorization record
          <textarea value={reason} onChange={e => setReason(e.target.value)} required minLength={10} maxLength={2000} rows={4} placeholder="Record why this member is being enrolled through this pathway." className="mt-2 block w-full border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
        </label>
        <label className="text-sm font-bold text-[#241b1d] md:col-span-2">Historical details (JSON object, optional)
          <textarea value={historicalDetails} onChange={e => setHistoricalDetails(e.target.value)} rows={4} className="mt-2 block w-full font-mono text-sm border border-[#470112]/20 bg-white px-3 py-3 font-normal" />
          <span className="mt-1 block text-xs font-normal text-[#241b1d]/50">You may record details such as previous roster/reference, former chapter, or supporting record notes. Do not include unnecessary sensitive personal data.</span>
        </label>
      </div>
      <div className="mt-6 border-t border-[#470112]/10 pt-5">
        <label className="flex items-start gap-3 text-sm leading-6 text-[#241b1d]/75">
          <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1" />
          <span>I confirm that the person, chapter, effective date, category, and reason have been reviewed, and that I am exercising National Executive President enrollment authority.</span>
        </label>
        <button type="submit" disabled={submitting || loadingOptions || !chapterId || !confirmed} className="mt-5 bg-[#470112] px-6 py-3 text-sm font-extrabold text-white disabled:opacity-50">{submitting ? "Recording enrollment…" : "Record membership enrollment"}</button>
        <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">Submitting this form creates an official membership record. Membership numbers are sequential and never reused. No standard application, internship, assessments, examination, or chapter endorsement will be fabricated.</p>
      </div>
    </form>
  </div>;
}
