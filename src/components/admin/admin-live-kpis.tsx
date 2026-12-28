"use client";

import {
  ClipboardList,
  Weight,
  Wallet,
  Recycle,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import type {
  AdminAnalyticsSummary,
} from "@/features/analytics/admin-analytics.types";

import {
  formatAnalyticsRevenue,
  formatAnalyticsWeight,
  formatRecoveryRate,
} from "@/features/analytics/admin-analytics.api";

interface AdminLiveKpisProps {
  data: AdminAnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

const numberFormat =
  new Intl.NumberFormat("en-BD");

export default function AdminLiveKpis({
  data,
  loading,
  error,
  onRefresh,
}: AdminLiveKpisProps) {

  const pending = data
    ? data.statusDistribution.find(
        item => item.status === "REQUESTED"
      )?.count ?? 0
    : null;

  const metrics = [
    {
      label: "Total requests",

      value: data
        ? numberFormat.format(
            data.totalRequests
          )
        : null,

      description: "All-time pickup requests",
      icon: ClipboardList,
    },
    {
      label: "Collected waste",

      value: data
        ? formatAnalyticsWeight(
            data.totalCollectedWeight
          )
        : null,

      description: "Actual measured weight",
      icon: Weight,
    },
    {
      label: "Gross revenue",

      value: data
        ? formatAnalyticsRevenue(
            data.totalRevenueMinor
          )
        : null,

      description: "Verified paid collections",
      icon: Wallet,
    },
    {
      label: "Recovery rate",

      value: data
        ? formatRecoveryRate(
            data.recoveryRate
          )
        : null,

      description: "Recycled and reused waste",
      icon: Recycle,
    },
    {
      label: "Pending approval",

      value: pending !== null
        ? numberFormat.format(pending)
        : null,

      description: "Awaiting admin review",
      icon: Clock,
    },
    {
      label: "Processed requests",

      value: data
        ? numberFormat.format(
            data.processedRequests
          )
        : null,

      description: "Completed recycling records",
      icon: CheckCircle2,
    },
  ];

  return (
    <section
      aria-label="Platform key metrics"
      aria-busy={loading}
      className="space-y-3">

      <div className="flex items-center
        justify-between gap-3">

        <div>
          <h2 className="text-base font-bold">
            Key performance indicators
          </h2>

          <p className="mt-1 text-xs
            text-slate-500 dark:text-slate-400">
            All-time platform statistics
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh key metrics"
          className="rounded-lg border p-2
            text-slate-500 transition
            hover:bg-green-50
            disabled:opacity-50
            dark:border-white/10">

          <RefreshCw
            size={15}
            className={loading
              ? "motion-safe:animate-spin"
              : ""}
          />
        </button>
      </div>

      {error && (
        <div role="alert"
          className="flex items-start gap-2
            rounded-xl border border-red-200
            bg-red-50 p-3 text-xs
            text-red-800">

          <AlertCircle
            size={17}
            className="shrink-0"
          />

          <div className="min-w-0">
            <p className="font-semibold">
              {data
                ? "Showing previously loaded metrics"
                : "Live metrics unavailable"}
            </p>

            <p className="mt-1 break-words">
              {error}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1
        gap-3 min-[400px]:grid-cols-2
        xl:grid-cols-3 2xl:grid-cols-6">

        {metrics.map(metric => (
          <article
            key={metric.label}
            className="min-w-0 rounded-2xl
              border border-slate-200
              bg-white p-4 shadow-sm
              transition-colors
              hover:border-green-300
              dark:border-white/10
              dark:bg-slate-900">

            <div className="inline-flex
              rounded-xl bg-[#E5F1E7]
              p-2.5 text-[#123B2B]
              dark:bg-[#C4EE91]/10
              dark:text-[#C4EE91]">

              <metric.icon size={20}/>
            </div>

            <p className="mt-4 text-xs
              font-medium text-slate-500
              dark:text-slate-400">

              {metric.label}
            </p>

            {!data && loading ? (

              <div role="status"
                className="mt-2 h-8 w-3/4
                  rounded-md bg-slate-100
                  motion-safe:animate-pulse
                  dark:bg-slate-800">

                <span className="sr-only">
                  Loading {metric.label}
                </span>
              </div>

            ) : (

              <p className="mt-2 break-words
                text-xl font-bold
                tracking-tight tabular-nums
                text-slate-900
                sm:text-2xl dark:text-white">

                {metric.value ?? "Unavailable"}
              </p>
            )}

            <p className="mt-2 text-[11px]
              leading-relaxed text-slate-500
              dark:text-slate-400">

              {metric.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
