"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Wallet,
  CreditCard,
  Receipt,
  RefreshCw,
  ArrowRight,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck
} from "lucide-react";

import StatCard from "@/components/dashboard/stat-card";
import EmptyState from "@/components/dashboard/empty-state";

import {
  getMyPayments,
  getPaymentSummary
} from "@/features/payments/payment.api";

import {
  formatPaymentAmount
} from "@/features/payments/payment.types";

import type {
  PaymentSummary,
  PaymentListResponse,
  PaymentAttemptStatus
} from "@/features/payments/payment.types";

import {
  getMyRequests
} from "@/features/requests/request.api";

import type {
  RequestListResponse
} from "@/features/requests/request.types";

type Filter = PaymentAttemptStatus | "all";

const PAGE_SIZE = 6;

const statusStyles: Record<string, string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  UNPAID: "bg-amber-50 text-amber-800",
  PENDING: "bg-blue-50 text-blue-700",
  CREATING: "bg-blue-50 text-blue-700",
  FAILED: "bg-red-50 text-red-700",
  EXPIRED: "bg-slate-100 text-slate-600"
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      statusStyles[status] ?? "bg-slate-100 text-slate-600"
    }`}>
      {status}
    </span>
  );
}

function Pagination({
  page,
  totalPages,
  onChange
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-t p-4">
      <p className="text-sm text-slate-500">
        Page {page} of {totalPages}
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="rounded-lg border p-2 disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="rounded-lg border p-2 disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default function PaymentsPage() {
  const [summary, setSummary] =
    useState<PaymentSummary | null>(null);

  const [history, setHistory] =
    useState<PaymentListResponse | null>(null);

  const [outstanding, setOutstanding] =
    useState<RequestListResponse | null>(null);

  const [filter, setFilter] = useState<Filter>("all");
  const [historyPage, setHistoryPage] = useState(1);
  const [duePage, setDuePage] = useState(1);

  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const [stats, payments, requests] =
          await Promise.all([
            getPaymentSummary(),

            getMyPayments({
              page: historyPage,
              limit: PAGE_SIZE,
              status: filter
            }),

            getMyRequests({
              page: duePage,
              limit: PAGE_SIZE,
              status: "AWAITING_PAYMENT",
              sort: "newest"
            })
          ]);

        if (!active) return;

        setSummary(stats.data);
        setHistory(payments);
        setOutstanding(requests);

      } catch (err) {
        if (!active) return;

        setSummary(null);
        setHistory(null);
        setOutstanding(null);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load payment records."
        );

      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };

  }, [revision, filter, historyPage, duePage]);

  const dueRequests = (outstanding?.data ?? []).filter(
    request =>
      request.paymentStatus !== "PAID" &&
      typeof request.finalFee === "number"
  );

  function refresh() {
    setRevision(value => value + 1);
  }

  return (
    <div className="space-y-8">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
            <ShieldCheck size={15} />
            Secure billing
          </div>

          <h2 className="text-3xl font-bold text-[#123B2B]">
            Payments
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Manage collection fees and transaction history.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-[#123B2B] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

        <StatCard
          label="Total Paid"
          value={
            summary
              ? formatPaymentAmount(summary.totalPaidMinor)
              : "--"
          }
          icon={Wallet}
        />

        <StatCard
          label="Outstanding"
          value={
            summary
              ? formatPaymentAmount(summary.outstandingMinor)
              : "--"
          }
          icon={CreditCard}
        />

        <StatCard
          label="Paid Requests"
          value={summary?.paidRequests ?? "--"}
          icon={Receipt}
        />

      </div>

      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          <span className="flex-1">{error}</span>

          <button
            type="button"
            onClick={refresh}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div role="status" className="flex min-h-56 items-center justify-center gap-3 rounded-2xl border bg-white text-sm text-slate-500">
          <Loader2 size={22} className="animate-spin" />
          Loading payment records...
        </div>
      ) : !error && (
        <>
          <section className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-[#123B2B]">
                Outstanding payments
              </h3>

              <span className="text-sm text-slate-500">
                {summary?.outstandingRequests ?? 0} awaiting settlement
              </span>
            </div>

            {dueRequests.length === 0 ? (
              <EmptyState
                title="No outstanding payments on this page"
                description="Collection fees awaiting settlement will appear here."
              />
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">

                {dueRequests.map(request => (
                  <article
                    key={request._id}
                    className="rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#123B2B]">
                        <Wallet size={21} />
                      </div>

                      <StatusBadge status={request.paymentStatus} />

                    </div>

                    <p className="mt-4 break-all text-xs font-semibold text-slate-500">
                      {request.requestNumber}
                    </p>

                    <p className="mt-2 font-semibold text-[#123B2B]">
                      {request.items.map(item => item.categoryName).join(", ")}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {request.areaName}, {request.city}
                    </p>

                    <div className="mt-5 border-t pt-5">
                      <p className="text-xs text-slate-500">
                        Final collection fee
                      </p>

                      <p className="mt-1 text-2xl font-bold text-[#123B2B]">
                        {formatPaymentAmount(
                          Math.round((request.finalFee ?? 0) * 100)
                        )}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/requests/${request._id}`}
                      className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#123B2B] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#20583f]"
                    >
                      View payment
                      <ArrowRight size={16} />
                    </Link>
                  </article>
                ))}

              </div>
            )}

            <Pagination
              page={duePage}
              totalPages={outstanding?.pagination.totalPages ?? 0}
              onChange={setDuePage}
            />

          </section>

          <section className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <h3 className="text-xl font-bold text-[#123B2B]">
                  Transaction history
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Track your collection payment attempts.
                </p>
              </div>

              <select
                aria-label="Filter transaction status"
                value={filter}
                onChange={event => {
                  setFilter(event.target.value as Filter);
                  setHistoryPage(1);
                }}
                className="rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
              >
                <option value="all">All statuses</option>
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="CREATING">Creating</option>
                <option value="FAILED">Failed</option>
                <option value="EXPIRED">Expired</option>
              </select>

            </div>

            {(history?.data.length ?? 0) === 0 ? (
              <EmptyState
                title="No matching transactions"
                description="Payment attempts will appear here."
              />
            ) : (
              <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="p-4">Request</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Method</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Details</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">

                      {history?.data.map(payment => (
                        <tr
                          key={payment._id}
                          className="transition-colors hover:bg-slate-50"
                        >

                          <td className="p-4">
                            <p className="font-semibold text-[#123B2B]">
                              {payment.requestNumber}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Collection fee
                            </p>
                          </td>

                          <td className="whitespace-nowrap p-4 text-slate-500">
                            {new Date(
                              payment.paidAt ?? payment.createdAt
                            ).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              timeZone: "Asia/Dhaka"
                            })}
                          </td>

                          <td className="p-4">
                            {payment.provider === "NO_CHARGE"
                              ? "No charge"
                              : "Stripe"}
                          </td>

                          <td className="whitespace-nowrap p-4 font-semibold">
                            {formatPaymentAmount(payment.amountMinor)}
                          </td>

                          <td className="p-4">
                            <StatusBadge status={payment.status} />
                          </td>

                          <td className="p-4">
                            <Link
                              href={`/dashboard/requests/${payment.requestId}`}
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700"
                            >
                              View
                              <ArrowRight size={14} />
                            </Link>
                          </td>

                        </tr>
                      ))}

                    </tbody>
                  </table>
                </div>

                <Pagination
                  page={historyPage}
                  totalPages={history?.pagination.totalPages ?? 0}
                  onChange={setHistoryPage}
                />

              </div>
            )}

          </section>

          <div className="flex items-center justify-center gap-2 py-3 text-xs text-slate-500">
            <ShieldCheck size={15} />
            Stripe sandbox payments. No real money charged.
          </div>
        </>
      )}

    </div>
  );
}
