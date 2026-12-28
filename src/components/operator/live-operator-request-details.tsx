"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";

import {
  ArrowLeft,
  ArrowRight,
  Recycle,
  CheckCircle2,
  CalendarDays,
  MapPin,
  Package,
  Loader2,
  RefreshCw
} from "lucide-react";

import StatusBadge from "@/components/dashboard/status-badge";

import {
  getOperatorRequest,
  schedulePickup,
  recordCollection,
  enableCustomerPayment
} from "@/features/requests/operator-request.api";

import type {
  WasteRequest
} from "@/features/requests/request.types";

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 disabled:opacity-50";

const primary =
  "w-full rounded-xl bg-[#123b2b] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40";

const slots = [
  "09:00-12:00",
  "12:00-15:00",
  "15:00-18:00"
];

function today() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function money(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT"
  }).format(value);
}

export default function LiveOperatorRequestDetails({
  id
}: {
  id: string;
}) {

  const [request, setRequest] = useState<WasteRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const [date, setDate] = useState("");
  const [slot, setSlot] = useState(slots[0]);
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  useEffect(() => {

    let cancelled = false;

    setLoading(true);
    setError("");
    setRequest(null);

    getOperatorRequest(id)
      .then(result => {

        if (cancelled) return;

        const data = result.data;

        setRequest(data);

        const preferred =
          data.scheduledDate || data.preferredDate;

        setDate(preferred >= today() ? preferred : today());

        const preferredSlot =
          data.scheduledTime || data.preferredTime;

        setSlot(
          slots.includes(preferredSlot)
            ? preferredSlot
            : slots[0]
        );

        setWeights(
          Object.fromEntries(
            data.items.map(item => [
              item.categoryId,
              item.actualWeight === undefined
                ? ""
                : String(item.actualWeight)
            ])
          )
        );

        setNote("");

      })
      .catch(error => {

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load request."
          );
        }

      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };

  }, [id, revision]);

  const collectionItems = request?.items.map(item => ({
    categoryId: item.categoryId,
    actualWeight: Number(weights[item.categoryId] ?? "")
  })) ?? [];

  const validWeights =
    !!request &&
    request.items.every(item => {

      const raw = weights[item.categoryId] ?? "";
      const value = Number(raw);

      return raw.trim() !== "" &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 1000;

    }) &&
    collectionItems.some(item => item.actualWeight > 0);

  const previewFee = request?.items.reduce(
    (sum, item) => {

      const weight = Number(weights[item.categoryId] ?? "");

      return sum + (
        Number.isFinite(weight) &&
        weight >= 0 &&
        weight <= 1000
          ? weight * item.pricePerKg
          : 0
      );

    },
    0
  ) ?? 0;

  async function runAction(
    action: "schedule" | "collect" | "payment"
  ) {

    if (!request || lock.current) return;

    if (request.paymentStatus !== "UNPAID") return;

    if (action === "schedule") {

      if (
        request.status !== "APPROVED" ||
        !date ||
        date < today() ||
        !slots.includes(slot)
      ) {
        toast.error("Select a valid collection schedule.");
        return;
      }
    }

    if (
      action === "collect" &&
      (request.status !== "SCHEDULED" || !validWeights)
    ) {
      toast.error("Enter valid actual weights for every material.");
      return;
    }

    if (
      action === "payment" &&
      request.status !== "COLLECTED"
    ) return;

    if (!window.confirm(
      action === "schedule"
        ? "Confirm this pickup schedule?"
        : action === "collect"
        ? "Confirm actual collection weights? This action cannot be undone."
        : "Enable payment for the customer?"
    )) return;

    lock.current = true;
    setBusy(true);

    try {

      const result =
        action === "schedule"
          ? await schedulePickup(id, {
              scheduledDate: date,
              scheduledTime: slot,
              note: note.trim()
            })
          : action === "collect"
          ? await recordCollection(id, {
              items: collectionItems,
              note: note.trim()
            })
          : await enableCustomerPayment(id, note.trim());

      setRequest(result.data);
      setNote("");

      toast.success(
        result.message || "Request updated successfully."
      );

    } catch (error) {

      toast.error(
        error instanceof Error
          ? error.message
          : "Request update failed."
      );

      setRevision(value => value + 1);

    } finally {

      lock.current = false;
      setBusy(false);

    }
  }

  return (

    <div className="space-y-6">

      <Link
        href="/operator/requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-green-800"
      >
        <ArrowLeft size={17}/>
        Back to assigned requests
      </Link>

      {loading ? (

        <div className="flex justify-center rounded-2xl border bg-white p-16">
          <Loader2 className="animate-spin text-green-800"/>
        </div>

      ) : error || !request ? (

        <div className="rounded-2xl border bg-white p-10 text-center">

          <p role="alert" className="text-sm text-red-700">
            {error || "Request not found."}
          </p>

          <button
            onClick={() => setRevision(value => value + 1)}
            className="mt-4 font-semibold text-green-800"
          >
            Try Again
          </button>

        </div>

      ) : (

        <>

          <header className="flex flex-wrap items-center justify-between gap-4">

            <div>

              <p className="break-all text-xs font-semibold text-green-800">
                {request.requestNumber}
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Collection Details
              </h2>

            </div>

            <div className="flex items-center gap-3">

              <StatusBadge status={request.status}/>

              <button
                aria-label="Refresh request"
                disabled={busy}
                onClick={() => setRevision(value => value + 1)}
                className="rounded-xl border bg-white p-3 disabled:opacity-40"
              >
                <RefreshCw size={17}/>
              </button>

            </div>

          </header>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">

            <div className="space-y-5">

              <section className="rounded-2xl border bg-white p-5 sm:p-6">

                <h3 className="text-lg font-bold">
                  Customer & Location
                </h3>

                <p className="mt-4 font-semibold">
                  {request.customerName}
                </p>

                <div className="mt-4 flex items-start gap-3 text-sm">

                  <MapPin
                    size={19}
                    className="shrink-0 text-green-800"
                  />

                  <div>
                    <p className="font-semibold">
                      {request.areaName}, {request.city}
                    </p>

                    <p className="mt-1 break-words text-slate-500">
                      {request.address}
                    </p>
                  </div>

                </div>

                <div className="mt-4 flex items-start gap-3 text-sm">

                  <CalendarDays
                    size={19}
                    className="shrink-0 text-green-800"
                  />

                  <div>

                    <p className="font-semibold">
                      Preferred: {request.preferredDate}
                    </p>

                    <p className="text-slate-500">
                      {request.preferredTime}
                    </p>

                    {request.scheduledDate && (
                      <p className="mt-2 font-medium text-green-800">
                        Confirmed: {request.scheduledDate}
                        {" / "}
                        {request.scheduledTime}
                      </p>
                    )}

                  </div>

                </div>

                {request.description && (
                  <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
                    <p className="font-semibold">Customer instructions</p>

                    <p className="mt-2 break-words text-slate-600">
                      {request.description}
                    </p>
                  </div>
                )}

              </section>

              <section className="space-y-4 rounded-2xl border bg-white p-5 sm:p-6">

                <div className="flex items-center gap-3">
                  <Package size={21} className="text-green-800"/>
                  <h3 className="text-lg font-bold">Waste Materials</h3>
                </div>

                {request.items.map(item => (

                  <div
                    key={item.categoryId}
                    className="space-y-3 rounded-xl border p-4"
                  >

                    <div className="flex flex-wrap justify-between gap-3">

                      <div>

                        <p className="font-semibold">
                          {item.categoryName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {money(item.pricePerKg)} / kg
                        </p>

                      </div>

                      <div className="text-right">

                        <p className="text-xs text-slate-500">
                          Estimated weight
                        </p>

                        <p className="font-bold">
                          {item.estimatedWeight} kg
                        </p>

                      </div>

                    </div>

                    {item.description && (
                      <p className="break-words text-sm text-slate-600">
                        {item.description}
                      </p>
                    )}

                    {item.image && (

                      <div className="relative aspect-video max-w-sm overflow-hidden rounded-xl bg-slate-50">

                        <Image
                          src={item.image}
                          alt={`${item.categoryName} photograph`}
                          fill
                          sizes="(max-width: 640px) 100vw, 384px"
                          className="object-contain"
                        />

                      </div>

                    )}

                    {request.status === "SCHEDULED" &&
                      request.paymentStatus === "UNPAID" ? (

                      <div>

                        <label
                          htmlFor={`weight-${item.categoryId}`}
                          className="mb-2 block text-sm font-semibold"
                        >
                          Actual weight (kg)
                        </label>

                        <input
                          id={`weight-${item.categoryId}`}
                          type="number"
                          min="0"
                          max="1000"
                          step="any"
                          inputMode="decimal"
                          placeholder="Enter measured weight"
                          value={weights[item.categoryId] ?? ""}
                          disabled={busy}
                          onChange={event => {

                            const value = event.target.value;

                            setWeights(previous => ({
                              ...previous,
                              [item.categoryId]: value
                            }));

                          }}
                          className={field}
                        />

                      </div>

                    ) : item.actualWeight !== undefined ? (

                      <p className="text-sm font-semibold text-green-800">
                        Actual weight: {item.actualWeight} kg
                      </p>

                    ) : null}

                  </div>

                ))}

              </section>

              <section className="rounded-2xl border bg-white p-5 sm:p-6">

                <h3 className="mb-5 text-lg font-bold">
                  Activity History
                </h3>

                <div className="space-y-5 border-l-2 border-green-100 pl-4">

                  {[...request.history].reverse().map((item, index) => (

                    <div key={`${item.timestamp}-${index}`}>

                      <p className="text-sm font-semibold text-green-900">
                        {item.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(item.timestamp).toLocaleString("en-BD", {
                          timeZone: "Asia/Dhaka"
                        })}
                      </p>

                      {item.note && (
                        <p className="mt-2 break-words text-sm text-slate-600">
                          {item.note}
                        </p>
                      )}

                    </div>

                  ))}

                </div>

              </section>

            </div>

            <aside className="space-y-5">

              <section className="rounded-2xl bg-[#123b2b] p-6 text-white">

                <p className="text-sm text-green-100">
                  {request.finalFee !== undefined
                    ? "Final collection fee"
                    : "Estimated collection fee"}
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {money(request.finalFee ?? request.estimatedFee)}
                </p>

                <p className="mt-4 text-sm text-green-100">
                  Payment: {request.paymentStatus}
                </p>

              </section>

              {request.paymentStatus === "UNPAID" &&
                ["APPROVED", "SCHEDULED", "COLLECTED"].includes(request.status) && (

                <section className="space-y-4 rounded-2xl border bg-white p-5">

                  <h3 className="text-lg font-bold">

                    {request.status === "APPROVED"
                      ? "Schedule Pickup"
                      : request.status === "SCHEDULED"
                      ? "Confirm Collection"
                      : "Payment Readiness"}

                  </h3>

                  {request.status === "APPROVED" && (

                    <>

                      <label htmlFor="schedule-date" className="block text-sm font-semibold">
                        Collection date
                      </label>

                      <input
                        id="schedule-date"
                        type="date"
                        min={today()}
                        value={date}
                        disabled={busy}
                        onChange={event => setDate(event.target.value)}
                        className={field}
                      />

                      <label htmlFor="schedule-slot" className="block text-sm font-semibold">
                        Collection time
                      </label>

                      <select
                        id="schedule-slot"
                        value={slot}
                        disabled={busy}
                        onChange={event => setSlot(event.target.value)}
                        className={field}
                      >
                        {slots.map(item => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>

                    </>

                  )}

                  {request.status === "SCHEDULED" && (

                    <div className="rounded-xl bg-[#f1f3ed] p-4">

                      <p className="text-xs text-slate-500">
                        Calculated fee preview
                      </p>

                      <p className="mt-2 text-2xl font-bold text-green-950">
                        {money(previewFee)}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        The server verifies and calculates the final amount.
                      </p>

                    </div>

                  )}

                  {request.status === "COLLECTED" && (

                    <p className="text-sm text-slate-500">
                      Collection is recorded. Confirm the final fee to enable customer payment.
                    </p>

                  )}

                  <label htmlFor="operator-note" className="block text-sm font-semibold">
                    Operator note (optional)
                  </label>

                  <textarea
                    id="operator-note"
                    rows={3}
                    maxLength={500}
                    value={note}
                    disabled={busy}
                    onChange={event => setNote(event.target.value)}
                    className={field}
                  />

                  {request.status === "APPROVED" && (

                    <button
                      disabled={busy || !date || date < today()}
                      onClick={() => void runAction("schedule")}
                      className={primary}
                    >
                      {busy ? "Saving..." : "Confirm Schedule"}
                    </button>

                  )}

                  {request.status === "SCHEDULED" && (

                    <button
                      disabled={busy || !validWeights}
                      onClick={() => void runAction("collect")}
                      className={primary}
                    >
                      {busy ? "Saving..." : "Confirm Collection"}
                    </button>

                  )}

                  {request.status === "COLLECTED" && (

                    <button
                      disabled={busy}
                      onClick={() => void runAction("payment")}
                      className={primary}
                    >
                      {busy ? "Updating..." : "Enable Customer Payment"}
                    </button>

                  )}

                </section>

              )}

              {request.status === "PAID" &&
                request.paymentStatus === "PAID" &&
                request.processingStatus === "PENDING" && (

                <section className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">

                  <div className="flex items-center gap-2">
                    <Recycle size={22} />

                    <h3 className="text-lg font-bold">
                      Ready for Recycling
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-emerald-800">
                    Payment has been verified.
                    Allocate collected materials for recycling,
                    reuse and responsible disposal.
                  </p>

                  <div className="rounded-xl bg-white p-4">

                    <p className="text-xs text-slate-500">
                      Total collected weight
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {request.items.reduce(
                        (sum, item) =>
                          sum + (item.actualWeight ?? 0),
                        0
                      ).toFixed(2)} kg
                    </p>

                  </div>

                  <Link
                    href={`/operator/recycling?request=${encodeURIComponent(request._id)}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B2B] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
                  >
                    <Recycle size={18} />
                    Start Recycling
                    <ArrowRight size={17} />
                  </Link>

                  <p className="text-xs text-emerald-700">
                    Final submission is subject to server validation
                    and processing availability.
                  </p>

                </section>

              )}

              {request.status === "COMPLETED" &&
                request.processingStatus === "PROCESSED" && (

                <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">

                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={22} />

                    <h3 className="font-bold">
                      Recycling Completed
                    </h3>
                  </div>

                  <p className="mt-3 text-sm text-emerald-800">
                    This collection has been processed successfully.
                  </p>

                </section>

              )}

              {request.status === "AWAITING_PAYMENT" && (

                <div className="rounded-2xl border bg-white p-5">

                  <h3 className="font-bold text-green-900">
                    Awaiting Customer Payment
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    The final fee has been confirmed. Payment must be verified before recycling.
                  </p>

                </div>

              )}

            </aside>

          </div>

        </>

      )}

    </div>
  );
}
