"use client";

import Link from "next/link";

import {
  ArrowUpRight,
  RefreshCw,
  Leaf,
  AlertCircle,
} from "lucide-react";

interface AdminDashboardHeaderProps {
  loading: boolean;
  hasErrors: boolean;
  onRefresh: () => void;
}

export default function AdminDashboardHeader({
  loading,
  hasErrors,
  onRefresh,
}: AdminDashboardHeaderProps) {

  return (
    <section className="relative isolate
      overflow-hidden rounded-2xl
      bg-[#123B2B] p-5 text-white
      sm:p-7 lg:p-8">

      <div aria-hidden="true"
        className="pointer-events-none
          absolute -right-16 -top-24
          -z-10 h-80 w-80 rounded-full
          border-[45px] border-white/5"/>

      <div aria-hidden="true"
        className="pointer-events-none
          absolute -bottom-28 right-20
          -z-10 h-64 w-64 rounded-full
          bg-[#C4EE91]/5"/>

      <div className="flex items-start
        justify-between gap-4">

        <div>
          <p className="text-[10px]
            font-bold uppercase
            tracking-[0.2em] text-[#C4EE91]
            sm:text-xs">
            EcoLoop / Administration
          </p>

          <h1 className="mt-3 text-2xl
            font-bold tracking-tight
            sm:text-3xl lg:text-4xl">
            Operations overview
          </h1>

          <p className="mt-3 max-w-xl
            text-sm leading-relaxed
            text-green-100/80">
            Manage your collection network,
            monitor financial performance
            and measure environmental impact.
          </p>
        </div>

        <div className="hidden shrink-0
          rounded-2xl border border-white/10
          bg-white/5 p-4 sm:block">

          <Leaf
            size={34}
            className="text-[#C4EE91]"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap
        items-center gap-3">

        <Link
          href="/admin/requests"
          className="inline-flex items-center
            gap-2 rounded-xl bg-[#C4EE91]
            px-4 py-2.5 text-sm font-bold
            text-[#123B2B] transition
            hover:bg-[#D6F5AE]"
        >
          Review requests
          <ArrowUpRight size={16}/>
        </Link>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center
            gap-2 rounded-xl border
            border-white/20 px-4 py-2.5
            text-sm font-semibold
            transition hover:bg-white/10
            disabled:cursor-not-allowed
            disabled:opacity-60"
        >
          <RefreshCw
            size={15}
            className={loading
              ? "motion-safe:animate-spin"
              : ""}
          />

          {loading
            ? "Loading analytics..."
            : "Refresh data"}
        </button>

      </div>

      {hasErrors && (
        <div role="status"
          className="mt-5 flex items-start
            gap-2 rounded-xl border
            border-amber-300/20
            bg-amber-300/10 p-3
            text-xs text-amber-100">

          <AlertCircle
            size={16}
            className="shrink-0"
          />

          Some analytics sections could not
          be refreshed. Check their individual
          status and retry.
        </div>
      )}
    </section>
  );
}
