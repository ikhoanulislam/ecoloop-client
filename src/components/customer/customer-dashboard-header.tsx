"use client";

import Link from "next/link";

import {
  Leaf,
  Plus,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

interface Props {
  customerName?: string;
  loading: boolean;
  hasErrors: boolean;
  onRefresh: () => void;
}

export default function CustomerDashboardHeader({
  customerName,
  loading,
  hasErrors,
  onRefresh,
}: Props) {

  const firstName =
    customerName?.trim().split(/\s+/)[0]
      || "Customer";

  return (

    <section className="relative isolate overflow-hidden rounded-3xl bg-[#123B2B] p-5 text-white sm:p-7 lg:p-8">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[40px] border-white/5"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-12 h-64 w-64 rounded-full bg-[#C4EE91]/5"
      />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

        <div className="min-w-0 max-w-2xl">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#C4EE91] sm:text-xs">

            <Leaf size={14} />

            Personal sustainability workspace

          </div>

          <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">

            Welcome back, {firstName}.

          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">

            Every collection makes a difference.
            Track your progress towards a greener future.

          </p>

          <div className="mt-6 flex flex-wrap gap-3">

            <Link
              href="/dashboard/request-pickup"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C4EE91] px-4 py-3 text-sm font-semibold text-[#123B2B] transition hover:bg-[#D8F5B4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C4EE91]"
            >

              <Plus size={17} />

              Request pickup

            </Link>

            <button
              type="button"
              disabled={loading}
              onClick={onRefresh}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <RefreshCw
                size={16}
                className={
                  loading
                    ? "motion-safe:animate-spin"
                    : ""
                }
              />

              {loading ? "Refreshing..." : "Refresh"}

            </button>

          </div>

        </div>

        <Link
          href="/dashboard/requests"
          className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10 lg:w-56"
        >

          <div>

            <p className="text-xs text-[#C4EE91]">

              Collection activity

            </p>

            <p className="mt-1 text-sm font-semibold">

              Track my requests

            </p>

          </div>

          <ArrowUpRight
            size={19}
            className="shrink-0 text-[#C4EE91] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />

        </Link>

      </div>

      {hasErrors && (

        <div
          role="status"
          className="relative mt-5 flex items-start gap-2 rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-xs leading-relaxed text-amber-100"
        >

          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0"
          />

          Some analytics could not be refreshed.
          Available information is still displayed.

        </div>

      )}

    </section>

  );
}
