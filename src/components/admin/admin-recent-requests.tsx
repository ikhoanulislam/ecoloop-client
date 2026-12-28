"use client";

import Link from "next/link";

import {
  ClipboardList,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

import AnalyticsPanel from "./analytics-panel";

import type {
  AdminAnalyticsSummary,
} from "@/features/analytics/admin-analytics.types";

interface RecentRequestsProps {
  data: AdminAnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

const statusStyles: Record<string, string> = {
  REQUESTED:
    "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300",

  APPROVED:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",

  SCHEDULED:
    "bg-blue-50 text-blue-800 dark:bg-blue-500/10 dark:text-blue-300",

  COLLECTED:
    "bg-cyan-50 text-cyan-800 dark:bg-cyan-500/10 dark:text-cyan-300",

  AWAITING_PAYMENT:
    "bg-orange-50 text-orange-800 dark:bg-orange-500/10 dark:text-orange-300",

  PAID:
    "bg-lime-50 text-lime-800 dark:bg-lime-500/10 dark:text-lime-300",

  COMPLETED:
    "bg-green-50 text-green-800 dark:bg-green-500/10 dark:text-green-300",

  REJECTED:
    "bg-red-50 text-red-800 dark:bg-red-500/10 dark:text-red-300",

  CANCELLED:
    "bg-red-50 text-red-800 dark:bg-red-500/10 dark:text-red-300",
};

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, char => char.toUpperCase());
}

function formatDate(value: string) {

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminRecentRequests({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: RecentRequestsProps) {

  const requests =
    data?.recentRequests ?? [];

  return (
    <AnalyticsPanel
      title="Recent pickup requests"
      description="Latest requests across the platform"
      loading={loading}
      error={error}
      updatedAt={updatedAt}
      onRefresh={onRefresh}
      hasData={data !== null}
      empty={false}
    >

      {requests.length === 0 ? (

        <div className="rounded-xl
          border border-dashed p-8
          text-center">

          <ClipboardList
            size={30}
            className="mx-auto text-slate-400"
          />

          <p className="mt-3 text-sm
            font-semibold">

            No pickup requests yet
          </p>

          <p className="mt-1 text-xs
            text-slate-500">

            New customer requests will
            appear here.
          </p>
        </div>

      ) : (

        <div className="divide-y
          divide-slate-100
          dark:divide-white/10">

          {requests.map(request => (

            <Link
              key={request._id}
              href={`/admin/requests/${
                encodeURIComponent(request._id)
              }`}
              className="group flex
                flex-wrap items-center
                gap-3 rounded-lg py-4
                transition-colors
                hover:bg-slate-50
                dark:hover:bg-white/5">

              <div className="shrink-0
                rounded-xl bg-[#E5F1E7]
                p-3 text-[#123B2B]
                dark:bg-green-500/10
                dark:text-green-300">

                <ClipboardList size={19}/>
              </div>

              <div className="min-w-0
                flex-1 basis-40">

                <p className="break-all
                  text-sm font-bold">

                  {request.requestNumber}
                </p>

                <p className="mt-1
                  break-words text-xs
                  text-slate-500
                  dark:text-slate-400">

                  {request.customerName}
                  {" - "}
                  {request.areaName}
                </p>

                <p className="mt-1
                  text-[11px]
                  text-slate-500">

                  {formatDate(
                    request.createdAt
                  )}
                </p>
              </div>

              <div className="flex
                items-center gap-3">

                <div className="text-right">

                  <span className={`
                    inline-block rounded-md
                    px-2 py-1 text-[10px]
                    font-semibold
                    ${
                      statusStyles[
                        request.status
                      ] ??
                      "bg-slate-100 text-slate-700"
                    }
                  `}>

                    {formatStatus(
                      request.status
                    )}
                  </span>

                  <p className="mt-1
                    text-[10px]
                    text-slate-500">

                    Payment:{" "}
                    {formatStatus(
                      request.paymentStatus
                    )}
                  </p>
                </div>

                <ChevronRight
                  size={16}
                  className="shrink-0
                    text-slate-400
                    group-hover:text-green-700"
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-4 flex
        justify-end border-t pt-4
        dark:border-white/10">

        <Link
          href="/admin/requests"
          className="inline-flex
            items-center gap-1.5
            text-xs font-bold
            text-green-800 hover:underline
            dark:text-green-400">

          View all pickup requests
          <ArrowUpRight size={14}/>
        </Link>
      </div>

    </AnalyticsPanel>
  );
}
