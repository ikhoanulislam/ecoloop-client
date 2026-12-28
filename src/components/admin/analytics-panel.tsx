"use client";

import type { ReactNode } from "react";

import {
  AlertCircle,
  RefreshCw,
  BarChart3,
} from "lucide-react";

interface AnalyticsPanelProps {
  title: string;
  description?: string;
  loading?: boolean;
  error?: string | null;
  hasData: boolean;
  empty?: boolean;
  updatedAt?: string | null;
  onRefresh: () => void;
  children: ReactNode;
}

export default function AnalyticsPanel({
  title,
  description,
  loading = false,
  error,
  hasData,
  empty = false,
  updatedAt,
  onRefresh,
  children,
}: AnalyticsPanelProps) {

  return (
    <section
      aria-busy={loading}
      className="min-w-0 rounded-2xl border
        border-slate-200 bg-white p-4 shadow-sm
        sm:p-5 dark:border-white/10
        dark:bg-slate-900"
    >
      <header className="mb-5 flex
        items-start justify-between gap-3">

        <div className="min-w-0">
          <h2 className="text-base font-bold
            text-slate-900 dark:text-white">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-xs
              leading-relaxed text-slate-500
              dark:text-slate-400">
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label={`Refresh ${title}`}
          className="shrink-0 rounded-lg border
            p-2 text-slate-500 transition
            hover:bg-green-50 hover:text-green-800
            disabled:opacity-50
            dark:border-white/10"
        >
          <RefreshCw
            size={15}
            className={
              loading
                ? "motion-safe:animate-spin"
                : ""
            }
          />
        </button>
      </header>

      {error && (
        <div role="alert"
          className="mb-4 rounded-xl border
            border-red-200 bg-red-50 p-3
            text-sm text-red-800">

          <div className="flex items-start gap-2">
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0"
            />

            <div className="min-w-0">
              <p className="font-semibold">
                {hasData
                  ? "Refresh failed"
                  : "Unable to load analytics"}
              </p>

              <p className="mt-1 break-words text-xs">
                {error}
              </p>

              {hasData && (
                <p className="mt-2 text-xs">
                  Showing previously loaded data.
                </p>
              )}

              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="mt-3 rounded-lg
                  border border-red-300
                  px-3 py-1.5 text-xs font-bold
                  disabled:opacity-50"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {!hasData && loading ? (

        <div role="status"
          className="space-y-4
            motion-safe:animate-pulse">

          <span className="sr-only">
            Loading {title}
          </span>

          <div className="h-5 w-1/3
            rounded bg-slate-100
            dark:bg-slate-800"/>

          <div className="h-52 rounded-xl
            bg-slate-100 dark:bg-slate-800"/>
        </div>

      ) : hasData ? (

        empty ? (
          <div className="flex min-h-44
            flex-col items-center justify-center
            rounded-xl border border-dashed
            p-6 text-center">

            <BarChart3
              size={30}
              className="text-slate-400"
            />

            <p className="mt-3 text-sm font-bold">
              No records yet
            </p>

            <p className="mt-1 text-xs
              text-slate-500">
              Analytics will appear when
              records become available.
            </p>
          </div>
        ) : children

      ) : null}

      {updatedAt && (
        <p className="mt-4 text-[11px]
          text-slate-500 dark:text-slate-400">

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
