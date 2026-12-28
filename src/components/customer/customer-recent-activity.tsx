"use client";

import Link from "next/link";

import {
  ClipboardList,
  Truck,
  Clock,
  Wallet,
  Recycle,
  CircleCheck,
  CircleX,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";

import CustomerChartPanel from "./customer-chart-panel";

import type {
  RequestStatus,
} from "@/features/requests/request.types";

import type {
  CustomerAnalyticsSummary,
} from "@/features/analytics/customer-analytics.types";

import {
  formatCustomerAmount,
} from "@/features/analytics/customer-analytics.api";

interface Props {
  data: CustomerAnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

const statusConfig = {

  REQUESTED: {
    label: "Requested",
    icon: ClipboardList,
    tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  },

  APPROVED: {
    label: "Approved",
    icon: CircleCheck,
    tone: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
  },

  SCHEDULED: {
    label: "Scheduled",
    icon: Truck,
    tone: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300",
  },

  COLLECTED: {
    label: "Collected",
    icon: Truck,
    tone: "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300",
  },

  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    icon: Clock,
    tone: "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
  },

  PAID: {
    label: "Paid",
    icon: Wallet,
    tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  },

  COMPLETED: {
    label: "Completed",
    icon: Recycle,
    tone: "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300",
  },

  REJECTED: {
    label: "Rejected",
    icon: CircleX,
    tone: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
  },

  CANCELLED: {
    label: "Cancelled",
    icon: CircleX,
    tone: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  },

} satisfies Record<
  RequestStatus,
  {
    label: string;
    icon: typeof ClipboardList;
    tone: string;
  }
>;

function formatDate(value: string) {

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString(
    "en-BD",
    {
      timeZone: "Asia/Dhaka",
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

export default function CustomerRecentActivity({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: Props) {

  const requests = data?.recentRequests ?? [];

  return (

    <CustomerChartPanel
      title="Recent pickup activity"
      description="Your latest collection requests and their current status."
      loading={loading}
      error={error}
      hasData={data !== null}
      empty={false}
      updatedAt={updatedAt}
      onRefresh={onRefresh}
    >

      {requests.length === 0 ? (

        <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center dark:border-slate-700">

          <ClipboardList
            size={34}
            className="mx-auto text-emerald-600"
          />

          <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">

            No pickup requests yet

          </h3>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

            Create your first pickup request to start
            your recycling journey.

          </p>

          <Link
            href="/dashboard/request-pickup"
            className="mt-5 inline-flex rounded-xl bg-[#123B2B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
          >

            Request pickup

          </Link>

        </div>

      ) : (

        <div className="divide-y divide-slate-100 dark:divide-slate-800">

          {requests.map(request => {

            const status =
              statusConfig[request.status] ?? {
                label: "Unknown status",
                icon: ClipboardList,
                tone: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
              };

            const Icon = status.icon;

            const hasFinalFee =
              typeof request.finalFee === "number" &&
              Number.isFinite(request.finalFee);

            const fee = hasFinalFee
              ? request.finalFee!
              : request.estimatedFee;

            return (

              <Link
                key={request._id}
                href={`/dashboard/requests/${encodeURIComponent(request._id)}`}
                className="group flex min-w-0 items-start gap-3 rounded-xl px-1 py-4 transition hover:bg-slate-50 sm:items-center sm:px-2 dark:hover:bg-slate-800/50"
              >

                <div className={`shrink-0 rounded-xl p-2.5 ${status.tone}`}>

                  <Icon size={19} />

                </div>

                <div className="min-w-0 flex-1">

                  <p className="break-all text-xs font-semibold text-slate-900 sm:text-sm dark:text-white">

                    {request.requestNumber}

                  </p>

                  <p className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400">

                    {request.areaName || "Area unavailable"}

                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">

                    {formatDate(request.createdAt)}

                  </p>

                  <span className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-medium ${status.tone}`}>

                    {status.label}

                  </span>

                </div>

                <div className="min-w-0 max-w-[36%] text-right">

                  <p className="break-words text-sm font-semibold tabular-nums text-slate-900 dark:text-white">

                    {Number.isFinite(fee)
                      ? formatCustomerAmount(
                          Math.round(fee * 100)
                        )
                      : "--"}

                  </p>

                  <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">

                    {hasFinalFee
                      ? "Final fee"
                      : "Estimated fee"}

                  </p>

                  {request.paymentStatus === "PAID" && (

                    <p className="mt-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">

                      Payment verified

                    </p>

                  )}

                </div>

                <ChevronRight
                  size={16}
                  className="mt-1 hidden shrink-0 text-slate-400 transition group-hover:translate-x-0.5 sm:block"
                />

              </Link>

            );
          })}

        </div>

      )}

      <div className="mt-4 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">

        <Link
          href="/dashboard/requests"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 transition hover:text-emerald-900 dark:text-emerald-400"
        >

          View all requests

          <ArrowUpRight size={15} />

        </Link>

      </div>

    </CustomerChartPanel>

  );
}
