"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Search,
  RefreshCw,
  MapPin,
  CalendarDays,
  Package,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList
} from "lucide-react";

import StatusBadge from "@/components/dashboard/status-badge";

import {
  getOperatorRequests
} from "@/features/requests/operator-request.api";

import type {
  WasteRequest,
  RequestStatus,
  RequestQuery
} from "@/features/requests/request.types";

const statuses = [
  "all",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED"
] as const;

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700";

function money(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT"
  }).format(value);
}

function actionLabel(status: RequestStatus) {

  switch (status) {
    case "APPROVED":
      return "Schedule Pickup";

    case "SCHEDULED":
      return "Record Collection";

    case "COLLECTED":
      return "Review Final Fee";

    case "PAID":
      return "View Recycling Details";

    default:
      return "View Details";
  }
}

export default function AssignedRequests() {

  const [requests, setRequests] = useState<WasteRequest[]>([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] =
    useState<RequestStatus | "all">("all");

  const [sort, setSort] =
    useState<NonNullable<RequestQuery["sort"]>>("newest");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {

    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);

  }, [search]);

  useEffect(() => {

    let cancelled = false;

    setLoading(true);
    setError("");

    getOperatorRequests({
      search: debouncedSearch,
      status,
      sort,
      page,
      limit: 6
    })
      .then(result => {

        if (cancelled) return;

        const pages = Math.max(
          1,
          result.pagination.totalPages
        );

        if (page > pages) {
          setPage(pages);
          return;
        }

        setRequests(result.data);
        setTotal(result.pagination.total);
        setTotalPages(pages);

      })
      .catch(error => {

        if (!cancelled) {
          setRequests([]);

          setError(
            error instanceof Error
              ? error.message
              : "Unable to load assigned requests."
          );
        }

      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };

  }, [debouncedSearch, status, sort, page, revision]);

  function refresh() {
    setRevision(value => value + 1);
  }

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-green-800">
            Collection workspace
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Assigned Requests
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Manage your assigned waste collection operations.
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </header>

      <section className="rounded-2xl border bg-white p-4 sm:p-5">

        <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr]">

          <div className="relative">

            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              aria-label="Search assigned requests"
              placeholder="Search request, customer, area..."
              value={search}
              maxLength={100}
              onChange={event => setSearch(event.target.value)}
              className={`${field} pl-10`}
            />

          </div>

          <select
            aria-label="Filter request status"
            value={status}
            onChange={event => {
              setStatus(event.target.value as RequestStatus | "all");
              setPage(1);
            }}
            className={field}
          >
            {statuses.map(item => (
              <option key={item} value={item}>
                {item === "all"
                  ? "All statuses"
                  : item.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort assigned requests"
            value={sort}
            onChange={event => {
              setSort(event.target.value as NonNullable<RequestQuery["sort"]>);
              setPage(1);
            }}
            className={field}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="fee-high">Highest estimated fee</option>
            <option value="fee-low">Lowest estimated fee</option>
          </select>

        </div>

        {!loading && !error && (
          <p className="mt-4 text-xs text-slate-500">
            {total} matching assigned requests
          </p>
        )}

      </section>

      {loading ? (

        <div className="grid gap-4 xl:grid-cols-2">

          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl border bg-slate-100"
            />
          ))}

        </div>

      ) : error ? (

        <div className="rounded-2xl border bg-white p-10 text-center">

          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>

          <button
            onClick={refresh}
            className="mt-4 rounded-xl bg-green-50 px-5 py-3 text-sm font-semibold text-green-900"
          >
            Try Again
          </button>

        </div>

      ) : requests.length === 0 ? (

        <div className="rounded-2xl border bg-white p-12 text-center">

          <ClipboardList
            size={38}
            className="mx-auto mb-4 text-green-800"
          />

          <h3 className="font-bold text-slate-900">
            No assigned requests found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            New pickups will appear when an administrator assigns them to you.
          </p>

        </div>

      ) : (

        <div className="grid gap-4 xl:grid-cols-2">

          {requests.map(request => {

            const estimatedWeight = request.items.reduce(
              (sum, item) => sum + item.estimatedWeight,
              0
            );

            const actualWeight = request.items.reduce(
              (sum, item) => sum + (item.actualWeight ?? 0),
              0
            );

            return (

              <article
                key={request._id}
                className="flex min-w-0 flex-col rounded-2xl border bg-white p-5 transition-shadow hover:shadow-md"
              >

                <div className="flex flex-wrap items-start justify-between gap-3">

                  <div className="min-w-0">

                    <p className="break-all text-xs font-semibold text-green-800">
                      {request.requestNumber}
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {request.customerName}
                    </h3>

                  </div>

                  <StatusBadge status={request.status}/>

                </div>

                <div className="mt-5 space-y-4 text-sm">

                  <div className="flex items-start gap-3">

                    <MapPin
                      size={18}
                      className="shrink-0 text-green-800"
                    />

                    <div>
                      <p className="font-semibold">
                        {request.areaName}, {request.city}
                      </p>

                      <p className="mt-1 break-words text-slate-500">
                        {request.address}
                      </p>
                    </div>

                  </div>

                  <div className="flex items-start gap-3">

                    <CalendarDays
                      size={18}
                      className="shrink-0 text-green-800"
                    />

                    <div>

                      <p className="font-semibold">
                        {request.scheduledDate
                          ? "Confirmed schedule"
                          : "Preferred schedule"}
                      </p>

                      <p className="mt-1 text-slate-500">
                        {request.scheduledDate || request.preferredDate}
                        {" / "}
                        {request.scheduledTime || request.preferredTime}
                      </p>

                    </div>

                  </div>

                  <div className="flex items-start gap-3">

                    <Package
                      size={18}
                      className="shrink-0 text-green-800"
                    />

                    <div>
                      <p className="font-semibold">Waste materials</p>

                      <p className="mt-1 text-slate-500">
                        {request.items.map(item => item.categoryName).join(", ")}
                      </p>
                    </div>

                  </div>

                </div>

                <div className="my-5 grid grid-cols-2 gap-3 rounded-xl bg-[#f1f3ed] p-4">

                  <div>

                    <p className="text-xs text-slate-500">
                      {request.finalFee !== undefined
                        ? "Actual weight"
                        : "Estimated weight"}
                    </p>

                    <p className="mt-1 text-xl font-bold text-green-950">
                      {Number(
                        (request.finalFee !== undefined
                          ? actualWeight
                          : estimatedWeight).toFixed(2)
                      )} kg
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      {request.finalFee !== undefined
                        ? "Final fee"
                        : "Estimated fee"}
                    </p>

                    <p className="mt-1 text-xl font-bold text-green-950">
                      {money(request.finalFee ?? request.estimatedFee)}
                    </p>

                  </div>

                </div>

                <Link
                  href={`/operator/requests/${request._id}`}
                  className="mt-auto flex items-center justify-between gap-3 rounded-xl bg-[#123b2b] px-4 py-3 text-sm font-semibold text-white hover:bg-green-900"
                >
                  {actionLabel(request.status)}
                  <ArrowUpRight size={17}/>
                </Link>

              </article>

            );

          })}

        </div>

      )}

      {!loading && !error && total > 0 && (

        <footer className="flex items-center justify-between rounded-xl border bg-white p-4">

          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">

            <button
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage(value => value - 1)}
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <ChevronLeft size={18}/>
            </button>

            <button
              aria-label="Next page"
              disabled={page >= totalPages}
              onClick={() => setPage(value => value + 1)}
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <ChevronRight size={18}/>
            </button>

          </div>

        </footer>

      )}

    </div>
  );
}
