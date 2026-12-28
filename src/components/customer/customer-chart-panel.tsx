"use client";

import type { ReactNode } from "react";

import {
  RefreshCw,
  AlertCircle,
  ChartNoAxesColumn,
} from "lucide-react";

interface Props {
  title: string;
  description: string;
  loading: boolean;
  error: string | null;
  hasData: boolean;
  empty?: boolean;
  updatedAt: string | null;
  onRefresh: () => void;
  children: ReactNode;
}

export default function CustomerChartPanel({
  title,
  description,
  loading,
  error,
  hasData,
  empty = false,
  updatedAt,
  onRefresh,
  children,
}: Props) {

  return (
    <section
      aria-busy={loading}
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >

      <div className="flex items-start justify-between gap-3">

        <div className="min-w-0">

          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {description}
          </p>

        </div>

        <button
          type="button"
          aria-label={`Refresh ${title}`}
          onClick={onRefresh}
          disabled={loading}
          className="shrink-0 rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <RefreshCw
            size={16}
            className={
              loading
                ? "motion-safe:animate-spin"
                : ""
            }
          />
        </button>

      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <AlertCircle size={16} className="shrink-0" />

          {hasData
            ? "Refresh failed. Showing previously loaded data."
            : "Unable to load chart data. Use refresh to retry."}
        </div>
      )}

      {!hasData && loading ? (

        <div className="mt-6 h-64 rounded-xl bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800" />

      ) : !hasData ? (

        <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
          Chart data unavailable.
        </div>

      ) : empty ? (

        <div className="py-16 text-center">

          <ChartNoAxesColumn
            size={32}
            className="mx-auto text-slate-300 dark:text-slate-600"
          />

          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
            No activity recorded yet
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Your statistics will appear as activity is recorded.
          </p>

        </div>

      ) : (

        <div className="mt-5 min-w-0">
          {children}
        </div>

      )}

      {updatedAt && (
        <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">

          Last loaded:{" "}

          {new Date(updatedAt).toLocaleString(
            "en-BD",
            {
              timeZone: "Asia/Dhaka",
              dateStyle: "medium",
              timeStyle: "short",
            }
          )}

        </p>
      )}

    </section>
  );
}
