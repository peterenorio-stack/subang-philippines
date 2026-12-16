"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MemberRow = {
  membership_id: string;
  membership_number: string;
  full_name: string;
  preferred_name: string | null;
  chapter_id: string;
  chapter_name: string;
  chapter_type: string | null;
  membership_status: string;
  effective_membership_date: string | null;
  membership_category: string | null;
  approved_at: string | null;
  total_count: number;
};

const PAGE_SIZE = 50;

function pretty(value: string | null | undefined) {
  if (!value) return "—";
  return value.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00+08:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric", timeZone: "Asia/Manila" });
}

export default function MemberDirectory() {
  const supabase = useMemo(() => createClient(), []);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<MemberRow[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: rpcError } = await supabase.rpc("get_membership_directory", {
      p_search: search || null,
      p_chapter_id: null,
      p_limit: PAGE_SIZE,
      p_offset: offset,
    });

    if (rpcError) {
      setRows([]);
      setTotal(0);
      setError(rpcError.message);
    } else {
      const result = (data ?? []) as MemberRow[];
      setRows(result);
      setTotal(result.length ? Number(result[0].total_count) : 0);
    }
    setLoading(false);
  }, [offset, search, supabase]);

  useEffect(() => { void loadMembers(); }, [loadMembers]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOffset(0);
    setSearch(searchInput.trim());
  }

  const first = total === 0 ? 0 : offset + 1;
  const last = Math.min(offset + rows.length, total);
  const canPrevious = offset > 0;
  const canNext = offset + PAGE_SIZE < total;

  return (
    <section className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#241b1d]/55">Authorized enrolled-member directory</p>
          <p className="mt-1 text-2xl font-extrabold text-[#470112]">
            {loading ? "Loading…" : total.toLocaleString("en-PH")}
            <span className="ml-2 text-sm font-semibold text-[#241b1d]/55">members</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <form onSubmit={submitSearch} className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="member-directory-search">Search members</label>
            <input
              id="member-directory-search"
              type="search"
              value={searchInput}
              onChange={event => setSearchInput(event.target.value)}
              placeholder="Name or membership number"
              className="min-w-64 border border-[#470112]/20 bg-white px-3 py-2 text-sm"
            />
            <button type="submit" className="bg-[#470112] px-4 py-2 text-sm font-bold text-white">
              Search
            </button>
          </form>
          <button
            type="button"
            onClick={() => void loadMembers()}
            disabled={loading}
            className="border border-[#470112]/20 px-4 py-2 text-sm font-bold text-[#470112] disabled:opacity-50"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <p className="font-bold">Unable to load the Member Directory.</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-xs">Access is limited to the National Executive President and users with an explicit directory permission for the relevant HR department or chapter scope.</p>
        </div>
      )}

      <div className="mt-7 overflow-x-auto border border-[#470112]/10 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-[#470112] text-white">
            <tr>
              {["Membership number", "Member", "Chapter", "Status", "Effective date", "Category"].map(label => (
                <th key={label} className="px-4 py-3 font-bold">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#470112]/10">
            {rows.map(member => (
              <tr key={member.membership_id} className="hover:bg-[#faf7f2]">
                <td className="whitespace-nowrap px-4 py-4 font-bold text-[#470112]">{member.membership_number}</td>
                <td className="px-4 py-4">
                  <p className="font-bold text-[#241b1d]">{member.full_name}</p>
                  {member.preferred_name && member.preferred_name !== member.full_name && (
                    <p className="mt-1 text-xs text-[#241b1d]/55">Preferred: {member.preferred_name}</p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <p className="font-semibold">{member.chapter_name}</p>
                  {member.chapter_type && <p className="mt-1 text-xs text-[#241b1d]/50">{pretty(member.chapter_type)}</p>}
                </td>
                <td className="px-4 py-4">
                  <span className="inline-block rounded-full bg-[#f3eee8] px-2.5 py-1 text-xs font-semibold text-[#470112]">{pretty(member.membership_status)}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-[#241b1d]/75">{formatDate(member.effective_membership_date)}</td>
                <td className="px-4 py-4 text-[#241b1d]/75">{pretty(member.membership_category)}</td>
              </tr>
            ))}
            {!loading && !error && rows.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">
                {search ? "No enrolled members match your search." : "No enrolled members are available in your authorized scope."}
              </td></tr>
            )}
            {loading && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#241b1d]/50">Loading enrolled members…</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col justify-between gap-3 text-sm sm:flex-row sm:items-center">
        <p className="text-[#241b1d]/55">
          {total > 0 ? `Showing ${first.toLocaleString("en-PH")}–${last.toLocaleString("en-PH")} of ${total.toLocaleString("en-PH")} members` : "No records to display"}
          <span className="ml-2 text-xs">· Up to {PAGE_SIZE} records per page</span>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOffset(value => Math.max(0, value - PAGE_SIZE))}
            disabled={!canPrevious || loading}
            className="border border-[#470112]/20 px-4 py-2 font-bold text-[#470112] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setOffset(value => value + PAGE_SIZE)}
            disabled={!canNext || loading}
            className="border border-[#470112]/20 px-4 py-2 font-bold text-[#470112] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#241b1d]/45">
        This directory displays enrolled membership records only. Applicant dossiers and confidential application details remain in the separate HR register.
      </p>
    </section>
  );
}
