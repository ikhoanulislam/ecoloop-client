"use client";

import Link from "next/link";

import {
  ClipboardList,
  Truck,
  Weight,
  Wallet,
  Clock,
  CircleCheck,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import type {
  CustomerAnalyticsSummary,
} from "@/features/analytics/customer-analytics.types";

import {
  formatCustomerAmount,
  formatCustomerWeight,
} from "@/features/analytics/customer-analytics.api";

interface Props {
  data: CustomerAnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

const countFormatter =
  new Intl.NumberFormat("en-BD");

export default function CustomerLiveKpis({
  data,
  loading,
  error,
  onRefresh,
}: Props) {

  const metrics = [

    {
      label: "Total requests",

      value: data
        ? countFormatter.format(
            data.totalRequests
          )
        : null,

      description: "All-time requests",
      icon: ClipboardList,
      href: "/dashboard/requests",
      tone: "green",
    },

    {
      label: "Active requests",

      value: data
        ? countFormatter.format(
            data.activeRequests
          )
        : null,

      description: "Currently in progress",
      icon: Truck,
      href: "/dashboard/requests",
      tone: "blue",
    },

    {
      label: "Waste collected",

      value: data
        ? formatCustomerWeight(
            data.totalCollectedWeight
          )
        : null,

      description: "Actual measured weight",
      icon: Weight,
      href: "/dashboard/requests",
      tone: "green",
    },

    {
      label: "Total paid",

      value: data
        ? formatCustomerAmount(
            data.totalPaidMinor
          )
        : null,

      description: "Verified payments",
      icon: Wallet,
      href: "/dashboard/payments",
      tone: "green",
    },

    {
      label: "Outstanding fees",

      value: data
        ? formatCustomerAmount(
            data.outstandingFeeMinor
          )
        : null,

      description: "Awaiting payment",
      icon: Clock,
      href: "/dashboard/payments",
      tone:
        data && data.outstandingFeeMinor > 0
          ? "amber"
          : "green",
    },

    {
      label: "Completed requests",

      value: data
        ? countFormatter.format(
            data.completedRequests
          )
        : null,

      description: "Successfully processed",
      icon: CircleCheck,
      href: "/dashboard/requests",
      tone: "green",
    },

  ];

  return (

    <section
      aria-label="Personal dashboard statistics"
      aria-busy={loading}
      className="space-y-4"
    >

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">

            Your overview

          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

            Personal collection and payment statistics.

          </p>

        </div>

        <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">

          All time

        </span>

      </div>

      {error && (

        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30"
        >

          <div className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200">

            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0"
            />

            <div>

              <p className="font-medium">

                Unable to refresh statistics

              </p>

              <p className="mt-1 text-xs">

                {data
                  ? "Showing previously loaded information."
                  : "Statistics are temporarily unavailable."}

              </p>

            </div>

          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-300 px-3 py-2 text-xs font-medium text-amber-800 disabled:opacity-50 dark:border-amber-800 dark:text-amber-200"
          >

            <RefreshCw size={13} />

            Retry

          </button>

        </div>

      )}

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">

        {metrics.map(metric => {

          const Icon = metric.icon;

          const tone =
            metric.tone === "amber"
              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
              : metric.tone === "blue"
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                : "bg-[#EAF4E8] text-[#123B2B] dark:bg-emerald-950/50 dark:text-emerald-300";

          return (

            <Link
              key={metric.label}
              href={metric.href}
              className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800"
            >

              <div className="flex items-center justify-between">

                <div className={`rounded-xl p-2.5 ${tone}`}>

                  <Icon size={19} />

                </div>

                <ArrowUpRight
                  size={15}
                  className="text-slate-400 transition group-hover:text-emerald-600"
                />

              </div>

              <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">

                {metric.label}

              </p>

              {!data && loading ? (

                <div className="mt-2 h-8 w-24 max-w-full rounded-lg bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800" />

              ) : (

                <p className="mt-1 break-words text-xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white sm:text-2xl">

                  {metric.value ?? "--"}

                </p>

              )}

              <p className="mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">

                {metric.description}

              </p>

            </Link>

          );
        })}

      </div>

      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">

        Payment statistics reflect verified transactions,
        including sandbox payments in this demonstration.

      </p>

    </section>

  );
}
