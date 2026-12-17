"use client";

import { useMemo, useState } from "react";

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

const statusLabels: Record<ActivityRow["status"], string> = {
  draft: "Draft",
  published: "Published",
  ongoing: "Ongoing",
  completed: "Completed",
  cancelled: "Cancelled",
};

function formatDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ActivityRegistry({ activities }: { activities: ActivityRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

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

  return (
    <section className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#241b1d]/55">Activities available within your assigned permissions</p>
          <p className="mt-1 text-2xl font-extrabold text-[#470112]">
            {filtered.length.toLocaleString("en-PH")} <span className="text-sm font-semibold text-[#241b1d]/55">{filtered.length === 1 ? "activity" : "activities"}</span>
          </p>
        </div>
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
      </div>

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
                    <p className="font-extrabold text-[#470112]">{activity.title}</p>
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
