"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type ActivityRow = {
  id: string;
  title: string;
  activity_type: string | null;
  starts_on: string;
  ends_on: string;
  venue: string | null;
  organizing_unit_id: string;
  organizing_unit_name: string;
  responsible_person_id: string | null;
  status: "draft" | "published" | "ongoing" | "completed" | "cancelled";
  is_historical: boolean;
  created_at: string;
  updated_at: string;
};

export type ActivityOrganizingUnit = {
  id: string;
  code: string;
  name: string;
  unit_type: string;
  chapter_level: string | null;
};

type ActivityForm = {
  title: string;
  activityType: string;
  startsOn: string;
  endsOn: string;
  venue: string;
  description: string;
  organizingUnitId: string;
  isHistorical: boolean;
};

const emptyForm: ActivityForm = {
  title: "",
  activityType: "",
  startsOn: "",
  endsOn: "",
  venue: "",
  description: "",
  organizingUnitId: "",
  isHistorical: false,
};

const statusLabels: Record<ActivityRow["status"], string> = {
  draft: "Draft",
  published: "Published",
  ongoing: "Ongoing",
  completed: "Completed",
  cancelled: "Cancelled",
};

function todayInManila() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ActivityRegistry({
  activities,
  organizingUnits,
}: {
  activities: ActivityRow[];
  organizingUnits: ActivityOrganizingUnit[];
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ActivityForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return activities.filter((activity) => {
      const matchesStatus = status === "all" || activity.status === status;
      const searchable = [
        activity.title,
        activity.activity_type ?? "",
        activity.venue ?? "",
        activity.organizing_unit_name,
      ].join(" ").toLocaleLowerCase();
      return matchesStatus && (!normalized || searchable.includes(normalized));
    });
  }, [activities, query, status]);

  function openCreateForm() {
    setForm({ ...emptyForm, organizingUnitId: organizingUnits[0]?.id ?? "" });
    setError("");
    setNotice("");
    setShowForm(true);
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const { error: createError } = await supabase.rpc("create_activity", {
      p_title: form.title.trim(),
      p_starts_on: form.startsOn,
      p_ends_on: form.endsOn,
      p_organizing_unit_id: form.organizingUnitId,
      p_description: form.description.trim() || null,
      p_activity_type: form.activityType.trim() || null,
      p_venue: form.venue.trim() || null,
      p_responsible_person_id: null,
      p_is_historical: form.isHistorical,
    });
    setSaving(false);
    if (createError) {
      setError(createError.message);
      return;
    }
    setShowForm(false);
    setForm(emptyForm);
    setNotice("Activity record created as a draft.");
    router.refresh();
  }

  return (
    <section className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#241b1d]/55">Activities available within your assigned permissions</p>
          <p className="mt-1 text-2xl font-extrabold text-[#470112]">
            {filtered.length.toLocaleString("en-PH")} <span className="text-sm font-semibold text-[#241b1d]/55">{filtered.length === 1 ? "activity" : "activities"}</span>
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="grid gap-3 sm:grid-cols-[minmax(220px,1fr)_190px]">
            <label className="block text-xs font-bold text-[#241b1d]">
              Search activities
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, type, venue, or chapter"
                className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-bold text-[#241b1d]">
              Status
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 text-sm font-normal"
              >
                <option value="all">All statuses</option>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>
          {organizingUnits.length > 0 && (
            <button
              type="button"
              onClick={openCreateForm}
              className="whitespace-nowrap bg-[#470112] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#00619F]"
            >
              + Create activity
            </button>
          )}
        </div>
      </div>

      {notice && <p role="status" className="mt-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{notice}</p>}
      {error && !showForm && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      {showForm && (
        <section className="mt-7 border border-[#470112]/15 bg-white p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#045B01]">Official activity record</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#470112]">Create an activity</h2>
              <p className="mt-2 text-sm text-[#241b1d]/60">New records begin as drafts. Publishing is a separate, permission-checked action.</p>
            </div>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm font-bold text-[#470112]">Close ✕</button>
          </div>
          {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <form onSubmit={handleCreate} className="mt-7 grid gap-5 md:grid-cols-2">
            <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
              Activity title
              <input required maxLength={240} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Enter the official activity title" className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
            </label>
            <label className="block text-sm font-bold text-[#241b1d]">
              Organizing unit
              <select required value={form.organizingUnitId} onChange={(event) => setForm((current) => ({ ...current, organizingUnitId: event.target.value }))} className="mt-2 w-full border border-[#470112]/20 bg-white px-4 py-3 font-normal">
                {organizingUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.name} · {unit.code}</option>)}
              </select>
              <span className="mt-1 block text-xs font-normal text-[#241b1d]/50">Only units your account is authorized to manage are listed.</span>
            </label>
            <label className="block text-sm font-bold text-[#241b1d]">
              Activity type <span className="font-normal text-[#241b1d]/50">(optional)</span>
              <input maxLength={120} value={form.activityType} onChange={(event) => setForm((current) => ({ ...current, activityType: event.target.value }))} placeholder="e.g. Community outreach" className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
            </label>
            <label className="block text-sm font-bold text-[#241b1d]">
              Start date
              <input required type="date" value={form.startsOn} onChange={(event) => setForm((current) => ({ ...current, startsOn: event.target.value }))} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
            </label>
            <label className="block text-sm font-bold text-[#241b1d]">
              End date
              <input required type="date" min={form.startsOn || undefined} max={form.isHistorical ? todayInManila() : undefined} value={form.endsOn} onChange={(event) => setForm((current) => ({ ...current, endsOn: event.target.value }))} className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
            </label>
            <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
              Venue <span className="font-normal text-[#241b1d]/50">(optional)</span>
              <input maxLength={240} value={form.venue} onChange={(event) => setForm((current) => ({ ...current, venue: event.target.value }))} placeholder="Location or online venue" className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
            </label>
            <label className="block text-sm font-bold text-[#241b1d] md:col-span-2">
              Description <span className="font-normal text-[#241b1d]/50">(optional)</span>
              <textarea rows={4} maxLength={5000} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Purpose, objectives, and brief activity details" className="mt-2 w-full border border-[#470112]/20 px-4 py-3 font-normal" />
            </label>
            <label className="flex items-start gap-3 text-sm text-[#241b1d] md:col-span-2">
              <input type="checkbox" checked={form.isHistorical} onChange={(event) => setForm((current) => ({ ...current, isHistorical: event.target.checked }))} className="mt-1 h-4 w-4 accent-[#470112]" />
              <span><strong>Historical activity</strong><span className="mt-1 block text-xs font-normal text-[#241b1d]/55">Select only when encoding an activity that already took place. Historical records cannot have a future end date.</span></span>
            </label>
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button disabled={saving || organizingUnits.length === 0} className="bg-[#470112] px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60">{saving ? "Creating…" : "Create draft activity"}</button>
              <button type="button" onClick={() => setShowForm(false)} className="border border-[#470112]/20 px-6 py-3 text-sm font-bold text-[#470112]">Cancel</button>
            </div>
          </form>
        </section>
      )}

      {activities.length === 0 ? (
        <div className="mt-7 border border-dashed border-[#470112]/20 bg-white p-10 text-center">
          <h2 className="text-xl font-extrabold text-[#470112]">No activities are available yet</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#241b1d]/60">
            Activities will appear here when an authorized officer creates a record for an organizational unit within their assigned scope.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-7 border border-[#470112]/10 bg-white p-8 text-center">
          <h2 className="font-extrabold text-[#470112]">No matching activities</h2>
          <p className="mt-2 text-sm text-[#241b1d]/60">Try a different search term or status filter.</p>
        </div>
      ) : (
        <div className="mt-7 overflow-x-auto border border-[#470112]/10 bg-white">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-[#470112] text-white">
              <tr>
                {["Activity", "Date", "Organizing unit", "Venue", "Status"].map((label) => (
                  <th key={label} className="px-5 py-4 font-bold">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#470112]/10">
              {filtered.map((activity) => (
                <tr key={activity.id} className="hover:bg-[#faf7f2]">
                  <td className="px-5 py-4">
                    <Link href={`/admin/activities/${activity.id}`} className="font-extrabold text-[#470112] hover:text-[#00619F] hover:underline">{activity.title}</Link>
                    <p className="mt-1 text-xs text-[#241b1d]/50">
                      {activity.activity_type || "Activity"}
                      {activity.is_historical ? " · Historical record" : ""}
                    </p>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {formatDate(activity.starts_on)}
                    {activity.ends_on !== activity.starts_on && <><span className="text-[#241b1d]/40"> to </span>{formatDate(activity.ends_on)}</>}
                  </td>
                  <td className="px-5 py-4">{activity.organizing_unit_name}</td>
                  <td className="px-5 py-4">{activity.venue || "Not specified"}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex border border-[#470112]/15 bg-[#faf7f2] px-2.5 py-1 text-xs font-bold text-[#470112]">
                      {statusLabels[activity.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-5 text-xs text-[#241b1d]/45">
        This registry displays only records returned by the permission-checked database function. It does not expose direct table access.
      </p>
    </section>
  );
}
