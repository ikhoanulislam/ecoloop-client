"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ClipboardList,
  CalendarClock,
  CalendarDays,
  Scale,
  Wallet,
  Recycle,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Package
} from "lucide-react";

import DashboardWelcome from "@/components/dashboard/dashboard-welcome";
import StatusBadge from "@/components/dashboard/status-badge";
import OperatorAnalytics from "@/components/operator/operator-analytics";

import {
  getOperatorSummary
} from "@/features/requests/operator-summary.api";

import type {
  OperatorSummary
} from "@/features/requests/operator-summary.api";

export default function LiveOperatorDashboard() {

  const [summary, setSummary] =
    useState<OperatorSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {

    let cancelled = false;

    setLoading(true);
    setError("");

    getOperatorSummary()
      .then(data => {

        if (!cancelled) {
          setSummary(data);
        }

      })
      .catch(error => {

        if (!cancelled) {

          setSummary(null);

          setError(
            error instanceof Error
              ? error.message
              : "Unable to load dashboard."
          );

        }

      })
      .finally(() => {

        if (!cancelled) {
          setLoading(false);
        }

      });

    return () => {
      cancelled = true;
    };

  }, [revision]);

  const cards = summary ? [

    {
      label: "Assigned Requests",
      value: summary.totalAssigned,
      description: "All assigned operations",
      icon: ClipboardList
    },

    {
      label: "Pending Schedule",
      value: summary.pendingSchedule,
      description: "Requires your attention",
      icon: CalendarClock
    },

    {
      label: "Scheduled Pickups",
      value: summary.scheduled,
      description: "Confirmed collections",
      icon: CalendarDays
    },

    {
      label: "Collected Waste",
      value: `${summary.totalWeight} kg`,
      description: "Actual measured weight",
      icon: Scale
    },

    {
      label: "Awaiting Payment",
      value: summary.awaitingPayment,
      description: "Customer payment pending",
      icon: Wallet
    },

    {
      label: "Completed Requests",
      value: summary.completed,
      description: "Completed operations",
      icon: Recycle
    }

  ] : [];

  return (

    <div className="min-w-0 space-y-6">

      <DashboardWelcome role="operator"/>

      <section className="relative overflow-hidden rounded-3xl bg-[#123b2b] p-6 text-white sm:p-9">

        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[40px] border-white/5"/>

        <div className="relative">

          <p className="text-xs font-bold tracking-widest text-[#c4ee91]">
            ECOLOOP / OPERATOR WORKSPACE
          </p>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Collection overview.
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-green-100">
            Manage assigned pickups, monitor collected materials
            and track responsible recycling operations.
          </p>

          <Link
            href="/operator/requests"
            className="mt-6 inline-flex items-center gap-3 rounded-xl bg-[#c4ee91] px-5 py-3 text-sm font-bold text-[#123b2b]"
          >
            View Assigned Requests
            <ArrowRight size={17}/>
          </Link>

        </div>

      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="text-xl font-bold">
            Performance Overview
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            All-time statistics from your assigned requests
          </p>

        </div>

        <button
          disabled={loading}
          onClick={() => setRevision(value => value + 1)}
          className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
        >

          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          Refresh

        </button>

      </div>

      {loading ? (

        <div
          aria-busy="true"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >

          {Array.from({ length: 6 }).map((_, index) => (

            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl bg-slate-100"
            />

          ))}

        </div>

      ) : error || !summary ? (

        <section
          role="alert"
          className="rounded-2xl border bg-white p-8 text-center"
        >

          <AlertCircle className="mx-auto text-red-600"/>

          <p className="mt-3 font-semibold">
            Unable to load statistics
          </p>

          <p className="mt-2 text-sm text-slate-500">
            {error || "No dashboard response received."}
          </p>

          <button
            onClick={() => setRevision(value => value + 1)}
            className="mt-4 font-semibold text-green-800"
          >
            Try Again
          </button>

        </section>

      ) : (

        <>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {cards.map(card => (

              <article
                key={card.label}
                className="rounded-2xl border bg-white p-5 transition-shadow hover:shadow-sm"
              >

                <div className="flex items-center justify-between gap-3">

                  <p className="text-sm font-medium text-slate-600">
                    {card.label}
                  </p>

                  <div className="rounded-xl bg-[#edf5e7] p-2.5 text-[#123b2b]">
                    <card.icon size={20}/>
                  </div>

                </div>

                <p className="mt-3 text-3xl font-bold text-[#123b2b]">
                  {card.value}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {card.description}
                </p>

              </article>

            ))}

          </div>

          <OperatorAnalytics summary={summary}/>

          <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-green-200 bg-[#f1f3ed] p-5 sm:p-6">

            <div className="flex items-center gap-4">

              <div className="rounded-2xl bg-[#123b2b] p-4 text-white">
                <Recycle size={26}/>
              </div>

              <div>

                <p className="text-sm font-semibold text-green-900">
                  Recycling Operations
                </p>

                <p className="mt-1 text-2xl font-bold text-green-950">
                  {summary.readyForRecycling} ready
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {summary.processedRequests} requests processed
                </p>

              </div>

            </div>

            <Link
              href="/operator/requests?status=PAID"
              className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-green-900"
            >
              View Requests
              <ArrowRight size={16}/>
            </Link>

          </section>

          <section className="rounded-2xl border bg-white p-5 sm:p-6">

            <div className="flex items-center justify-between gap-3">

              <h3 className="text-lg font-bold">
                Recent Assigned Requests
              </h3>

              <Link
                href="/operator/requests"
                className="shrink-0 text-sm font-semibold text-green-800"
              >
                View all
              </Link>

            </div>

            {summary.recentRequests.length ? (

              <div className="mt-4 divide-y">

                {summary.recentRequests.map(request => (

                  <Link
                    key={request._id}
                    href={`/operator/requests/${request._id}`}
                    className="flex flex-wrap items-center gap-4 py-4"
                  >

                    <div className="rounded-xl bg-[#f1f3ed] p-3 text-green-900">
                      <Package size={20}/>
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="break-all text-sm font-semibold">
                        {request.requestNumber}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {request.customerName} / {request.areaName}, {request.city}
                      </p>

                    </div>

                    <StatusBadge status={request.status}/>

                    <ArrowRight size={17} className="text-green-800"/>

                  </Link>

                ))}

              </div>

            ) : (

              <div className="py-12 text-center text-sm text-slate-500">
                Assigned requests will appear here.
              </div>

            )}

          </section>

        </>

      )}

    </div>

  );
}
