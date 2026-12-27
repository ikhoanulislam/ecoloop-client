"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import { getMyRequests } from "@/features/requests/request.api";
import type {
  WasteRequest,
  RequestQuery
} from "@/features/requests/request.types";
import StatusBadge from "@/components/dashboard/status-badge";
import EmptyState from "@/components/dashboard/empty-state";

const statuses = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const inputClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700";

const pageSize = 5;

export default function RequestTable() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState<WasteRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const currentPage = page;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await getMyRequests({
          search: debouncedSearch,
          page,
          limit: pageSize,
          status: (
            status === "ALL" ? "all" : status
          ) as RequestQuery["status"],
          sort: (
            sort === "highest"
              ? "fee-high"
              : sort === "lowest"
                ? "fee-low"
                : sort
          ) as RequestQuery["sort"]
        });

        if (cancelled) return;

        const pages = Math.max(1, result.pagination.totalPages);

        if (page > pages) {
          setPage(pages);
          return;
        }

        setRows(result.data);
        setTotal(result.pagination.total);
        setTotalPages(pages);

      } catch (err) {
        if (!cancelled) {
          setRows([]);
          setTotal(0);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load pickup requests"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, status, sort, page, revision]);

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">My Requests</h2>
          <p className="mt-2 text-sm text-slate-500">
            Track and manage your waste collections.
          </p>
        </div>

        <Link
          href="/dashboard/request-pickup"
          className="flex items-center gap-2 rounded-xl bg-[#14532d] px-5 py-3 font-semibold text-white"
        >
          <Plus size={18} /> New Request
        </Link>
      </div>

      <section className="rounded-2xl border bg-white p-5">

        <div className="mb-6 flex flex-wrap gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              aria-label="Search requests"
              value={search} maxLength={100}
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
            {statuses.map(s => (
              <option key={s} value={s}>
                {s === "ALL" ? "All statuses" : s.replaceAll("_", " ")}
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
            <option value="highest">Highest fee</option>
            <option value="lowest">Lowest fee</option>
          </select>
        </div>

        {loading ? (
          <div role="status" className="space-y-3 py-5">
            {[1, 2, 3, 4, 5].map(item => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
            <p className="text-sm text-slate-500">
              Loading your pickup requests...
            </p>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl bg-red-50 p-6">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setRevision(value => value + 1)}
              className="mt-3 text-sm font-semibold text-red-800 underline"
            >
              Try again
            </button>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            title="No requests available"
            description="No pickup requests match your current filters."
            actionLabel="Request Pickup"
            actionHref="/dashboard/request-pickup"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  {["Request ID", "Waste", "Weight", "Date", "Fee", "Status", "Action"].map(label => (
                    <th key={label} scope="col" className="p-4 font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y">
                {rows.map(request => (
                  <tr key={request._id} className="hover:bg-green-50/40">

                    <td className="p-4 font-bold text-green-900">
                      {request.requestNumber}
                    </td>

                    <td className="p-4">
                      {request.items.map(i => i.categoryName).join(", ")}
                    </td>

                    <td className="p-4">
                      {request.items.reduce(
                        (sum, item) => sum + (item.actualWeight ?? item.estimatedWeight),
                        0
                      )} kg
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {request.createdAt.slice(0, 10)}
                    </td>

                    <td className="p-4 whitespace-nowrap font-semibold">
                      BDT {(request.finalFee ?? request.estimatedFee).toFixed(2)}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <StatusBadge status={request.status} />
                    </td>

                    <td className="p-4">
                      <Link
                        href={`/dashboard/requests/${request._id}`}
                        className="inline-flex items-center gap-1 font-semibold text-green-800"
                      >
                        Details <ArrowUpRight size={15} />
                      </Link>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5">

          <p className="text-sm text-slate-500">
            {loading ? "Loading requests..." : error ? "Requests unavailable" : `${total} matching requests`}
          </p>

          <div className="flex items-center gap-3">
            <button
              aria-label="Previous page"
              disabled={loading || !!error || currentPage === 1}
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
              disabled={loading || !!error || currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

      </section>
    </div>
  );
}



