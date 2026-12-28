"use client";

import {
  Leaf,
  Recycle,
  Repeat2,
  Trash2,
  Weight,
  CircleCheck,
  RefreshCw,
  AlertCircle,
  Info,
} from "lucide-react";

import type {
  CustomerAnalyticsSummary,
} from "@/features/analytics/customer-analytics.types";

import {
  formatCustomerWeight,
  formatCustomerRecoveryRate,
} from "@/features/analytics/customer-analytics.api";

interface Props {
  data: CustomerAnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

const circumference = 2 * Math.PI * 64;

export default function CustomerEnvironmentalImpact({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: Props) {

  const processedWeight =
    data?.processedWeight ?? 0;

  const recoveryRate =
    data?.recoveryRate ?? null;

  const ringProgress =
    recoveryRate === null
      ? 0
      : Math.max(
          0,
          Math.min(100, recoveryRate)
        );

  const materials = [

    {
      label: "Recycled",
      value: data?.totalRecycled ?? 0,
      color: "#27845B",
      icon: Recycle,
      tone: "text-emerald-700 dark:text-emerald-300",
    },

    {
      label: "Reused",
      value: data?.totalReused ?? 0,
      color: "#A3D66D",
      icon: Repeat2,
      tone: "text-lime-700 dark:text-lime-300",
    },

    {
      label: "Disposed",
      value: data?.totalDisposed ?? 0,
      color: "#94A3B8",
      icon: Trash2,
      tone: "text-slate-500 dark:text-slate-400",
    },

  ];

  const distributionTotal =
    materials.reduce(
      (sum, item) => sum + item.value,
      0
    );

  const balanceMismatch =
    data !== null &&
    Math.abs(
      distributionTotal - processedWeight
    ) > 0.0001;

  const distributionValid =
    data !== null &&
    !balanceMismatch &&
    materials.every(item =>
      Number.isFinite(item.value) &&
      item.value >= 0
    );

  return (

    <section
      aria-busy={loading}
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >

      <div className="flex items-start justify-between gap-3">

        <div className="flex min-w-0 items-start gap-3">

          <div className="shrink-0 rounded-xl bg-[#EAF4E8] p-3 text-[#123B2B] dark:bg-emerald-950/50 dark:text-emerald-300">

            <Leaf size={22} />

          </div>

          <div className="min-w-0">

            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">

              Your environmental impact

            </h2>

            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

              Small contributions. Meaningful change.

            </p>

          </div>

        </div>

        <button
          type="button"
          aria-label="Refresh environmental impact"
          title="Refresh environmental impact"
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
          className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
        >

          <AlertCircle
            size={16}
            className="shrink-0"
          />

          {data
            ? "Unable to refresh. Showing previously loaded recovery statistics."
            : "Environmental statistics are temporarily unavailable. Use refresh to retry."}

        </div>

      )}

      {!data && loading ? (

        <div className="mt-6 grid gap-5 sm:grid-cols-2">

          <div className="mx-auto h-40 w-40 rounded-full bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800" />

          <div className="space-y-4">

            <div className="h-16 rounded-xl bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800" />

            <div className="h-16 rounded-xl bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800" />

          </div>

        </div>

      ) : !data ? (

        <div className="py-12 text-center">

          <Leaf
            size={30}
            className="mx-auto text-slate-300"
          />

          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">

            Environmental statistics unavailable.

          </p>

        </div>

      ) : data.processedRequests === 0 ? (

        <div className="mt-5 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 px-5 py-10 text-center dark:border-emerald-900 dark:bg-emerald-950/20">

          <Recycle
            size={34}
            className="mx-auto text-emerald-600 dark:text-emerald-400"
          />

          <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">

            Your recycling journey starts here

          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">

            Recovery statistics will appear after your
            collected waste has been processed.

          </p>

        </div>

      ) : (

        <>

          <div className="mt-6 grid items-center gap-6 sm:grid-cols-2">

            <div className="flex flex-col items-center">

              <svg
                viewBox="0 0 160 160"
                role="img"
                aria-label={`Recovery rate: ${formatCustomerRecoveryRate(recoveryRate)}`}
                className="h-44 w-44 max-w-full"
              >

                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="13"
                  className="text-slate-100 dark:text-slate-800"
                />

                {recoveryRate !== null && (

                  <circle
                    cx="80"
                    cy="80"
                    r="64"
                    fill="none"
                    stroke="#27845B"
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={
                      circumference *
                      (1 - ringProgress / 100)
                    }
                    transform="rotate(-90 80 80)"
                  />

                )}

                <text
                  x="80"
                  y="78"
                  textAnchor="middle"
                  className="fill-slate-900 text-[25px] font-semibold dark:fill-white"
                >

                  {recoveryRate === null
                    ? "N/A"
                    : `${recoveryRate.toFixed(1)}%`}

                </text>

                <text
                  x="80"
                  y="98"
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] dark:fill-slate-400"
                >

                  Recovery rate

                </text>

              </svg>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

                Based on processed waste

              </p>

            </div>

            <div className="space-y-3">

              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">

                  <Weight size={15} />

                  Total processed

                </div>

                <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">

                  {formatCustomerWeight(processedWeight)}

                </p>

              </div>

              <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30">

                <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">

                  <Recycle size={15} />

                  Material recovered

                </div>

                <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-emerald-800 dark:text-emerald-300">

                  {formatCustomerWeight(data.recoveredWeight)}

                </p>

              </div>

            </div>

          </div>

          {distributionValid && distributionTotal > 0 && (

            <div
              aria-hidden="true"
              className="mt-6 flex h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            >

              {materials.map(item => (

                <div
                  key={item.label}
                  style={{
                    width: `${item.value / distributionTotal * 100}%`,
                    backgroundColor: item.color,
                  }}
                />

              ))}

            </div>

          )}

          <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">

            {materials.map(item => {

              const Icon = item.icon;

              return (

                <div
                  key={item.label}
                  className="min-w-0 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                >

                  <div className={`flex items-center gap-2 text-xs ${item.tone}`}>

                    <Icon size={15} />

                    {item.label}

                  </div>

                  <p className="mt-2 break-words text-lg font-semibold tabular-nums text-slate-900 dark:text-white">

                    {formatCustomerWeight(item.value)}

                  </p>

                </div>

              );

            })}

          </div>

          {!distributionValid && (

            <p
              role="status"
              className="mt-3 text-xs text-amber-700 dark:text-amber-300"
            >

              Material totals require verification.
              The distribution chart is unavailable.

            </p>

          )}

          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">

            <CircleCheck
              size={18}
              className="shrink-0 text-emerald-600"
            />

            {data.processedRequests.toLocaleString("en-BD")}

            {" "}

            {data.processedRequests === 1
              ? "request successfully processed"
              : "requests successfully processed"}

          </div>

        </>

      )}

      <div className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">

        <Info
          size={14}
          className="mt-0.5 shrink-0"
        />

        <p>

          All-time recovery statistics are based on
          recorded recycling outcomes, not estimated
          pickup weight.

          {updatedAt && (

            <span className="mt-1 block">

              Last loaded:{" "}

              {new Date(updatedAt).toLocaleString(
                "en-BD",
                {
                  timeZone: "Asia/Dhaka",
                  dateStyle: "medium",
                  timeStyle: "short",
                }
              )}

            </span>

          )}

        </p>

      </div>

    </section>

  );
}
