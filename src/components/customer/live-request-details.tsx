"use client";

import Image from "next/image";
import CollectionPayment from "@/components/customer/collection-payment";


import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Package,
  Clock,
  CheckCircle2,
  Loader2
} from "lucide-react";

import { toast } from "sonner";

import {
  getMyRequest,
  cancelMyRequest
} from "@/features/requests/request.api";

import type {
  WasteRequest
} from "@/features/requests/request.types";

import StatusBadge from "@/components/dashboard/status-badge";

const cancellable = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED"
];

function money(value: number) {
  return `BDT ${value.toFixed(2)}`;
}

export default function LiveRequestDetails({
  id
}: {
  id: string;
}) {
  const [request, setRequest] = useState<WasteRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [cancelling, setCancelling] = useState(false);

  const cancelLock = useRef(false);

    const refreshPayment = useCallback(() => {
      setRevision(value => value + 1);
    }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      setRequest(null);

      try {
        const result = await getMyRequest(id);

        if (active) setRequest(result.data);

      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load request"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [id, revision]);

  async function cancel() {
    if (!request || cancelLock.current) return;

    if (!window.confirm("Cancel this pickup request?")) {
      return;
    }

    cancelLock.current = true;
    setCancelling(true);

    try {
      const result = await cancelMyRequest(
        request._id,
        "Cancelled by customer"
      );

      setRequest(result.data);
      toast.success("Pickup request cancelled");

    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Cancellation failed"
      );

      setRevision(value => value + 1);

    } finally {
      cancelLock.current = false;
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-6">

      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#28724d]"
      >
        <ArrowLeft size={18}/>
        Back to my requests
      </Link>

      {loading ? (
        <div role="status" className="flex items-center gap-3 rounded-2xl border bg-white p-8">
          <Loader2 className="animate-spin" size={20}/>
          Loading request details...
        </div>
      ) : error || !request ? (
        <div role="alert" className="rounded-2xl border bg-white p-8">
          <h2 className="text-xl font-semibold">
            Request unavailable
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            {error || "Request not found"}
          </p>
          <button
            onClick={() => setRevision(value => value + 1)}
            className="mt-5 font-semibold text-[#28724d]"
          >
            Try again
          </button>
        </div>
      ) : (
        <>

          <section className="rounded-3xl bg-[#123b2b] p-6 text-white md:p-8">

            <div className="flex flex-wrap items-start justify-between gap-4">

              <div className="min-w-0">
                <p className="text-xs uppercase tracking-widest text-white/60">
                  Collection request
                </p>

                <h1 className="mt-3 break-all text-xl font-semibold md:text-2xl">
                  {request.requestNumber}
                </h1>

                <p className="mt-2 text-sm text-white/70">
                  Submitted {request.createdAt.slice(0, 10)}
                </p>
              </div>

              <StatusBadge status={request.status}/>

            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">

              <div className="rounded-2xl bg-white/10 p-5">
                <p className="text-xs text-white/70">
                  Estimated fee
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#c4ee91]">
                  {money(request.estimatedFee)}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 p-5">
                <p className="text-xs text-white/70">
                  Final fee
                </p>
                <p className="mt-2 text-xl font-semibold">
                  {typeof request.finalFee !== "number"
                    ? "Not calculated"
                    : money(request.finalFee)}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 p-5">
                <p className="text-xs text-white/70">
                  Payment status
                </p>
                <p className="mt-2 text-xl font-semibold">
                  {request.paymentStatus}
                </p>
              </div>

            </div>

          </section>

          <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">

            <div className="space-y-6">

              <section className="rounded-2xl border bg-white p-6">

                <h2 className="flex items-center gap-3 text-lg font-semibold text-[#123b2b]">
                  <Package size={22}/>
                  Waste materials
                </h2>

                <div className="mt-5 divide-y">

                  {request.items.map(item => (
                    <div key={item.categoryId} className="py-5">

                      <div className="flex flex-wrap justify-between gap-3">

                        <div>
                          <h3 className="font-semibold">
                            {item.categoryName}
                          </h3>

                          <p className="mt-2 text-sm text-slate-500">
                            {item.estimatedWeight} kg estimated
                            {" / "}
                            {money(item.pricePerKg)} per kg
                          </p>

                          {item.actualWeight !== undefined && (
                            <p className="mt-1 text-sm text-slate-600">
                              Actual weight: {item.actualWeight} kg
                            </p>
                          )}

                        </div>

                        <strong className="text-[#123b2b]">
                          {money((item.actualWeight ?? item.estimatedWeight) * item.pricePerKg)}
                        </strong>

                      </div>

                      {item.image && (
                        <div className="mt-4 max-w-sm">
                          <p className="mb-2 text-xs font-semibold text-slate-500">
                            Material photograph
                          </p>

                          <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                            <Image
                              src={item.image}
                              alt={`${item.categoryName} photograph`}
                              fill
                              sizes="(max-width: 640px) 90vw, 384px"
                              className="object-contain"
                            />
                          </div>
                        </div>
                      )}

{item.description && (
                        <p className="mt-3 break-words text-sm text-slate-600">
                          {item.description}
                        </p>
                      )}

                    </div>
                  ))}

                </div>

                {request.description && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Additional instructions
                    </p>
                    <p className="mt-2 break-words text-sm">
                      {request.description}
                    </p>
                  </div>
                )}

              </section>

              <section className="rounded-2xl border bg-white p-6">

                <h2 className="flex items-center gap-3 text-lg font-semibold text-[#123b2b]">
                  <MapPin size={22}/>
                  Collection location
                </h2>

                <p className="mt-5 font-medium">
                  {request.areaName}, {request.city}
                </p>

                <p className="mt-2 break-words text-sm text-slate-600">
                  {request.address}
                </p>

                <div className="mt-6 border-t pt-5">

                  <h3 className="flex items-center gap-2 font-semibold">
                    <CalendarDays size={18}/>
                    Preferred schedule
                  </h3>

                  <p className="mt-3 text-sm">
                    {request.preferredDate}
                    {" | "}
                    {request.preferredTime}
                  </p>

                  {request.scheduledDate && (
                    <p className="mt-3 text-sm text-[#28724d]">
                      Confirmed: {request.scheduledDate}
                      {" "}
                      {request.scheduledTime}
                    </p>
                  )}

                  <p className="mt-4 text-sm text-slate-500">
                    Operator: {request.operatorName || "Not assigned yet"}
                  </p>

                </div>

              </section>

            </div>

            <aside className="space-y-6">

              <CollectionPayment
                key={request._id}
                request={request}
                onRefresh={refreshPayment}
              />


              <section className="rounded-2xl border bg-white p-6">

                <h2 className="flex items-center gap-2 font-semibold text-[#123b2b]">
                  <Clock size={20}/>
                  Request timeline
                </h2>

                <div className="mt-6 space-y-6">

                  {request.history.map((event, index) => (
                    <div
                      key={`${event.timestamp}-${index}`}
                      className="flex gap-3"
                    >

                      <CheckCircle2
                        size={20}
                        className="mt-1 shrink-0 text-[#28724d]"
                      />

                      <div className="min-w-0">

                        <p className="text-sm font-semibold">
                          {event.status.replaceAll("_", " ")}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {new Date(event.timestamp).toLocaleString("en-GB", {
                            timeZone: "Asia/Dhaka"
                          })}
                        </p>

                        {event.note && (
                          <p className="mt-2 break-words text-xs text-slate-600">
                            {event.note}
                          </p>
                        )}

                      </div>

                    </div>
                  ))}

                </div>

              </section>

              {cancellable.includes(request.status) &&
                request.paymentStatus === "UNPAID" && (

                <section className="rounded-2xl border bg-white p-6">

                  <h2 className="font-semibold">
                    Manage request
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    You can cancel before collection begins.
                  </p>

                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={cancel}
                    className="mt-5 w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {cancelling
                      ? "Cancelling..."
                      : "Cancel pickup request"}
                  </button>

                </section>

              )}

            </aside>

          </div>

        </>
      )}

    </div>
  );
}
