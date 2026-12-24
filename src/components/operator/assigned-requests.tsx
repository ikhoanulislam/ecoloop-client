"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import { operatorRequests } from "@/data/operator-requests";
import { getEstimatedWeight } from "@/features/operator/business-rules";
import StatusBadge from "@/components/dashboard/status-badge";
import EmptyState from "@/components/dashboard/empty-state";

const statuses = [
  "ALL",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

const inputClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700";

export default function AssignedRequests() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const filtered = operatorRequests
    .filter(request => {
      const text = [
        request.id,
        request.customerName,
        request.areaName,
        ...request.items.map(i => i.categoryName),
      ].join(" ").toLowerCase();

      return text.includes(search.trim().toLowerCase()) &&
        (status === "ALL" || request.status === status);
    })
    .sort((a, b) => {
      if (sort === "oldest")
        return a.createdAt.localeCompare(b.createdAt);

      if (sort === "weight")
        return getEstimatedWeight(b) - getEstimatedWeight(a);

      return b.createdAt.localeCompare(a.createdAt);
    });

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const rows = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Assigned Requests</h2>
        <p className="mt-2 text-slate-500">
          Manage your assigned waste collection operations.
        </p>
      </div>

      <section className="rounded-2xl border bg-white p-5">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              aria-label="Search assigned requests"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search requests..."
              className={`${inputClass} w-full pl-11`}
            />
          </div>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={e => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            {statuses.map(item => (
              <option key={item} value={item}>
                {item === "ALL"
                  ? "All statuses"
                  : item.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort requests"
            value={sort}
            onChange={e => {
              setSort(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="weight">Highest weight</option>
          </select>
        </div>
      </section>

      {rows.length === 0 ? (
        <EmptyState
          title="No assigned requests available"
          description="Assigned collection requests will appear here when the live service is connected."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map(request => (
            <article
              key={request.id}
              className="rounded-2xl border bg-white p-6 transition hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-green-900">
                  {request.id}
                </h3>

                <StatusBadge status={request.status} />
              </div>

              <p className="mt-5 font-semibold">
                {request.items.map(i => i.categoryName).join(", ")}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Customer: {request.customerName}
              </p>

              <div className="mt-5 space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin size={17} className="text-green-700" />
                  {request.areaName}
                </div>

                <div className="flex items-center gap-2">
                  <CalendarDays size={17} className="text-green-700" />
                  {request.scheduledDate || request.preferredDate}
                </div>
              </div>

              <div className="mt-5 flex justify-between rounded-xl bg-green-50 p-4">
                <span className="text-sm">Estimated weight</span>
                <strong>{getEstimatedWeight(request)} kg</strong>
              </div>

              <Link
                href={`/operator/requests/${request.id}`}
                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#14532d] py-3 font-semibold text-white"
              >
                Manage Request <ArrowUpRight size={17} />
              </Link>
            </article>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between rounded-xl border bg-white p-4">
        <p className="text-sm text-slate-500">
          {filtered.length} matching requests
        </p>

        <div className="flex items-center gap-3">
          <button
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="text-sm">
            {currentPage} / {totalPages}
          </span>

          <button
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
