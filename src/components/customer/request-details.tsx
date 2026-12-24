"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  CalendarDays,
  UserRound,
  Wallet
} from "lucide-react";
import { toast } from "sonner";

import type { WasteRequest } from "@/types/request";
import { requestLifecycle } from "@/data/demo-requests";
import StatusBadge from "@/components/dashboard/status-badge";

export default function RequestDetails({
  request
}: {
  request: WasteRequest;
}) {
  const currentIndex = requestLifecycle.indexOf(request.status);

  const terminal =
    request.status === "CANCELLED" ||
    request.status === "REJECTED";

  const canCancel = [
    "REQUESTED",
    "APPROVED",
    "SCHEDULED"
  ].includes(request.status);

  const canPay =
    request.status === "AWAITING_PAYMENT" &&
    ["UNPAID", "FAILED"].includes(request.paymentStatus) &&
    request.finalFee !== undefined;

  return (
    <div className="space-y-6">

      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-green-800"
      >
        <ArrowLeft size={17} /> Back to requests
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-green-700">
            REQUEST DETAILS
          </p>
          <h2 className="mt-2 text-3xl font-bold">{request.id}</h2>
        </div>

        <StatusBadge status={request.status} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">

        <div className="min-w-0 space-y-6">

          <section className="rounded-2xl border bg-white p-6">
            <h3 className="mb-5 text-xl font-bold">Waste details</h3>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    {["Category", "Estimated", "Actual", "Rate/kg"].map(h => (
                      <th key={h} className="p-3">{h}</th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {request.items.map(item => (
                    <tr key={item.categoryId}>
                      <td className="p-3 font-semibold">{item.categoryName}</td>
                      <td className="p-3">{item.estimatedWeight} kg</td>
                      <td className="p-3">
                        {item.actualWeight !== undefined
                          ? `${item.actualWeight} kg`
                          : "Pending"}
                      </td>
                      <td className="p-3">BDT {item.pricePerKg}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {request.description && (
              <p className="mt-5 text-sm text-slate-600">
                {request.description}
              </p>
            )}
          </section>

          <section className="rounded-2xl border bg-white p-6">
            <h3 className="mb-6 text-xl font-bold">Pickup information</h3>

            <div className="space-y-6">
              <div className="flex gap-4">
                <MapPin className="shrink-0 text-green-800" />
                <div>
                  <p className="font-semibold">{request.areaName}</p>
                  <p className="mt-2 text-sm text-slate-500">{request.address}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <CalendarDays className="shrink-0 text-green-800" />
                <div>
                  <p className="font-semibold">
                    {request.scheduledDate || request.preferredDate}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Preferred time: {request.preferredTime}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <UserRound className="shrink-0 text-green-800" />
                <div>
                  <p className="font-semibold">Assigned operator</p>
                  <p className="mt-2 text-sm text-slate-500">
                    {request.operatorName || "Not assigned yet"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-6">
            <h3 className="mb-6 text-xl font-bold">Request timeline</h3>

            {terminal && (
              <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">
                This request has been {request.status.toLowerCase()}.
              </div>
            )}

            <div className="space-y-6">
              {requestLifecycle.map((status, index) => {
                const completed = terminal
                  ? request.history.some(h => h.status === status)
                  : index <= currentIndex;

                const current = status === request.status;

                const event = request.history.find(h => h.status === status);

                const Icon = current
                  ? Clock
                  : completed ? CheckCircle2 : Circle;

                return (
                  <div key={status} className="flex gap-4">
                    <Icon
                      size={23}
                      className={completed ? "text-green-700" : "text-slate-300"}
                    />

                    <div>
                      <p className={`text-sm font-semibold capitalize ${
                        completed ? "text-green-900" : "text-slate-400"
                      }`}>
                        {status.toLowerCase().replaceAll("_", " ")}
                      </p>

                      {event && (
                        <p className="mt-1 text-xs text-slate-500">
                          {event.timestamp.slice(0, 10)}
                        </p>
                      )}

                      {current && (
                        <p className="mt-1 text-xs font-semibold text-green-700">
                          Current stage
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="space-y-5 xl:sticky xl:top-28">

          <section className="rounded-2xl border bg-white p-6">
            <Wallet className="text-green-800" size={30} />
            <h3 className="mt-4 text-xl font-bold">Payment summary</h3>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between">
                <span>Estimated fee</span>
                <strong>BDT {request.estimatedFee.toFixed(2)}</strong>
              </div>

              <div className="flex justify-between">
                <span>Payment status</span>
                <strong>{request.paymentStatus}</strong>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-green-50 p-5">
              <p className="text-xs font-semibold text-green-800">
                FINAL COLLECTION FEE
              </p>

              <p className="mt-2 text-3xl font-bold text-green-900">
                {request.finalFee !== undefined
                  ? `BDT ${request.finalFee.toFixed(2)}`
                  : "Pending"}
              </p>
            </div>

            {canPay && (
              <button
                onClick={() => toast.info("Payment gateway integration is pending.")}
                className="mt-5 w-full rounded-xl bg-[#14532d] py-4 font-semibold text-white"
              >
                Pay Now
              </button>
            )}
          </section>

          {canCancel && (
            <section className="rounded-2xl border bg-white p-6">
              <h3 className="font-bold">Cancel request</h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Cancellation is subject to the current collection status
                and server-side verification.
              </p>

              <button
                onClick={() => {
                  if (window.confirm("Review cancellation for this request?")) {
                    toast.info("Cancellation service is not connected yet.");
                  }
                }}
                className="mt-5 w-full rounded-xl border border-red-200 py-3 font-semibold text-red-700"
              >
                Cancel Request
              </button>
            </section>
          )}

        </aside>
      </div>
    </div>
  );
}
