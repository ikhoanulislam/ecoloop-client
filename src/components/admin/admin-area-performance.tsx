"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
  MapPin,
  Search,
  Weight,
  Wallet,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import AnalyticsPanel from "./analytics-panel";

import type {
  AreaAnalytics,
} from "@/features/analytics/admin-analytics.types";

import {
  formatAnalyticsRevenue,
  formatAnalyticsWeight,
} from "@/features/analytics/admin-analytics.api";

interface AreaPerformanceProps {
  data: AreaAnalytics | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

type SortKey =
  | "weight"
  | "revenue"
  | "requests"
  | "completion"
  | "name";

const PAGE_SIZE = 6;

const numberFormat =
  new Intl.NumberFormat("en-BD");

export default function AdminAreaPerformance({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: AreaPerformanceProps) {

  const [search, setSearch] = useState("");
  const [sort, setSort] =
    useState<SortKey>("weight");

  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {

    const query =
      search.trim().toLowerCase();

    const rows = (data?.areas ?? [])
      .filter(area =>
        `${area.areaName} ${area.city}`
          .toLowerCase()
          .includes(query)
      );

    return rows.sort((a, b) => {

      switch (sort) {
        case "revenue":
          return b.revenueMinor -
            a.revenueMinor;

        case "requests":
          return b.totalRequests -
            a.totalRequests;

        case "completion":
          return (b.completionRate ?? -1) -
            (a.completionRate ?? -1);

        case "name":
          return a.areaName.localeCompare(
            b.areaName
          );

        default:
          return b.collectedWeight -
            a.collectedWeight;
      }
    });

  }, [data, search, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const currentPage =
    Math.min(page, totalPages);

  const visibleRows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const metrics = [
    {
      label: "Reporting areas",
      value: numberFormat.format(
        data?.totalAreas ?? 0
      ),
      icon: MapPin,
    },
    {
      label: "Collected waste",
      value: formatAnalyticsWeight(
        data?.totalCollectedWeight ?? 0
      ),
      icon: Weight,
    },
    {
      label: "Gross revenue",
      value: formatAnalyticsRevenue(
        data?.totalRevenueMinor ?? 0
      ),
      icon: Wallet,
    },
  ];

  return (
    <AnalyticsPanel
      title="Service area performance"
      description="All-time collection, payments and request completion"
      loading={loading}
      error={error}
      updatedAt={updatedAt}
      onRefresh={onRefresh}
      hasData={data !== null}
      empty={false}
    >

      <div className="grid gap-3
        sm:grid-cols-3">

        {metrics.map(metric => (
          <div
            key={metric.label}
            className="min-w-0 rounded-xl
              bg-slate-50 p-4
              dark:bg-slate-800/60">

            <div className="flex items-center
              gap-2 text-xs font-medium
              text-slate-500
              dark:text-slate-400">

              <metric.icon
                size={16}
                className="shrink-0
                  text-green-700
                  dark:text-green-400"
              />

              {metric.label}
            </div>

            <p className="mt-3 break-words
              text-xl font-bold
              tracking-tight tabular-nums">

              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <div className="my-5 flex flex-col
        gap-3 sm:flex-row">

        <div className="relative
          min-w-0 flex-1">

          <Search
            size={16}
            className="pointer-events-none
              absolute left-3 top-1/2
              -translate-y-1/2
              text-slate-400"
          />

          <input
            type="search"
            aria-label="Search service areas"
            placeholder="Search area or city..."
            value={search}
            onChange={event => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl
              border border-slate-200
              bg-transparent py-2.5
              pl-9 pr-3 text-sm
              outline-none
              focus:border-green-500
              dark:border-white/10"
          />
        </div>

        <select
          aria-label="Sort area performance"
          value={sort}
          onChange={event => {
            setSort(
              event.target.value as SortKey
            );
            setPage(1);
          }}
          className="rounded-xl border
            border-slate-200 bg-white
            px-3 py-2.5 text-sm
            dark:border-white/10
            dark:bg-slate-900"
        >
          <option value="weight">
            Highest collected weight
          </option>

          <option value="revenue">
            Highest revenue
          </option>

          <option value="requests">
            Most requests
          </option>

          <option value="completion">
            Highest completion rate
          </option>

          <option value="name">
            Area name A-Z
          </option>
        </select>

      </div>

      {visibleRows.length === 0 ? (

        <div className="rounded-xl
          border border-dashed
          p-8 text-center">

          <MapPin
            size={28}
            className="mx-auto
              text-slate-400"
          />

          <p className="mt-3 text-sm
            font-semibold">

            {search.trim()
              ? "No matching areas"
              : "No area activity recorded"}
          </p>

          <p className="mt-1 text-xs
            text-slate-500">

            {search.trim()
              ? "Try a different search."
              : "Areas will appear after pickup requests are created."}
          </p>

          {search.trim() && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="mt-3 text-sm
                font-semibold text-green-700
                dark:text-green-400">

              Clear search
            </button>
          )}
        </div>

      ) : (

        <div
          tabIndex={0}
          role="region"
          aria-label="Scrollable area performance table"
          className="overflow-x-auto
            rounded-xl border
            border-slate-200
            dark:border-white/10">

          <table className="w-full
            min-w-[850px]
            text-left text-sm">

            <thead className="bg-slate-50
              text-xs text-slate-500
              dark:bg-slate-800/60
              dark:text-slate-400">

              <tr>
                <th scope="col" className="p-4">
                  Service area
                </th>

                <th scope="col" className="p-4">
                  Requests
                </th>

                <th scope="col" className="p-4">
                  Collected weight
                </th>

                <th scope="col" className="p-4">
                  Gross revenue
                </th>

                <th scope="col" className="p-4">
                  Completion rate
                </th>
              </tr>
            </thead>

            <tbody className="divide-y
              divide-slate-100
              dark:divide-white/10">

              {visibleRows.map(area => (

                <tr
                  key={area.areaId}
                  className="transition-colors
                    hover:bg-slate-50/70
                    dark:hover:bg-white/5">

                  <td className="p-4">
                    <div className="flex
                      items-center gap-3">

                      <div className="rounded-lg
                        bg-green-50 p-2
                        text-green-800
                        dark:bg-green-500/10
                        dark:text-green-300">

                        <MapPin size={17}/>
                      </div>

                      <div>
                        <p className="font-bold">
                          {area.areaName}
                        </p>

                        <p className="mt-1
                          text-xs text-slate-500">

                          {area.city}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <p className="font-semibold
                      tabular-nums">

                      {area.totalRequests}
                    </p>

                    <p className="mt-1 text-xs
                      text-slate-500">

                      {area.completedRequests} completed
                    </p>

                    <p className="mt-1 text-xs
                      text-slate-500">

                      {area.cancelledRequests} cancelled
                    </p>
                  </td>

                  <td className="p-4">
                    <p className="font-bold
                      tabular-nums">

                      {formatAnalyticsWeight(
                        area.collectedWeight
                      )}
                    </p>

                    <p className="mt-1 text-xs
                      text-slate-500">

                      {area.collectedRequests} collections
                    </p>
                  </td>

                  <td className="p-4">
                    <p className="font-bold
                      tabular-nums">

                      {formatAnalyticsRevenue(
                        area.revenueMinor
                      )}
                    </p>

                    <p className="mt-1 text-xs
                      text-slate-500">

                      {area.paidRequests} paid requests
                    </p>
                  </td>

                  <td className="p-4">
                    <div className="w-28">

                      <p className="mb-2
                        text-xs font-bold
                        tabular-nums">

                        {area.completionRate === null
                          ? "N/A"
                          : `${area.completionRate.toFixed(1)}%`}
                      </p>

                      <div
                        aria-hidden="true"
                        className="h-2
                          overflow-hidden
                          rounded-full
                          bg-slate-100
                          dark:bg-slate-800">

                        <div
                          className="h-full
                            rounded-full
                            bg-[#27845B]"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                0,
                                area.completionRate ?? 0
                              )
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mt-4 flex flex-wrap
          items-center justify-between gap-3">

          <p className="text-xs
            text-slate-500">

            Showing{" "}
            {(currentPage - 1) * PAGE_SIZE + 1}
            {" - "}
            {Math.min(
              currentPage * PAGE_SIZE,
              filtered.length
            )}
            {" of "}
            {filtered.length} areas
          </p>

          <div className="flex items-center
            gap-2">

            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage <= 1}
              onClick={() =>
                setPage(currentPage - 1)
              }
              className="rounded-lg border
                p-2 disabled:opacity-40">

              <ChevronLeft size={16}/>
            </button>

            <span className="text-xs
              font-semibold tabular-nums">

              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setPage(currentPage + 1)
              }
              className="rounded-lg border
                p-2 disabled:opacity-40">

              <ChevronRight size={16}/>
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap
        items-center justify-between gap-3
        border-t pt-4
        dark:border-white/10">

        <p className="max-w-lg text-[11px]
          leading-relaxed text-slate-500">

          Completion rate is completed requests
          divided by all requests in an area.
          Revenue represents verified gross
          payments, including test payments.
        </p>

        <Link
          href="/admin/areas"
          className="inline-flex items-center
            gap-1.5 text-xs font-bold
            text-green-800
            hover:underline
            dark:text-green-400">

          Manage service areas
          <ArrowUpRight size={14}/>
        </Link>
      </div>

    </AnalyticsPanel>
  );
}
