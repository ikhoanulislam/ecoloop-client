"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Scale,
  Calculator,
  Info
} from "lucide-react";
import { toast } from "sonner";

import type { WasteRequest } from "@/types/request";
import StatusBadge from "@/components/dashboard/status-badge";

import {
  canSchedule,
  canCollect,
  canProcess,
  calculateFinalFee
} from "@/features/operator/business-rules";

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-700";

function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export default function OperatorRequestDetails({
  request
}: {
  request: WasteRequest;
}) {
  const [date, setDate] = useState(request.preferredDate);
  const [time, setTime] = useState(request.preferredTime);
  const [note, setNote] = useState("");

  const [weights, setWeights] = useState<Record<string, string>>(
    Object.fromEntries(
      request.items.map(item => [
        item.categoryId,
        String(item.actualWeight ?? item.estimatedWeight),
      ])
    )
  );

  const numericWeights = Object.fromEntries(
    Object.entries(weights).map(([key, value]) => [
      key,
      Number(value),
    ])
  );

  const validWeights = request.items.every(item => {
    const raw = weights[item.categoryId];
    const value = Number(raw);

    return raw !== undefined &&
      raw.trim() !== "" &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 1000;
  });

  const actualTotal = Object.values(numericWeights)
    .reduce((sum, value) => sum + value, 0);

  const finalFee = validWeights
    ? calculateFinalFee(request, numericWeights)
    : 0;

  function validateSchedule() {
    if (!date || date < today()) {
      toast.error("Select a valid collection date.");
      return;
    }

    if (!["09:00-12:00", "12:00-15:00", "15:00-18:00"].includes(time)) {
      toast.error("Select a valid collection time.");
      return;
    }

    toast.info("Schedule validated. Backend submission is pending.");
  }

  function validateCollection() {
    if (!validWeights || actualTotal <= 0) {
      toast.error("Enter valid actual weights with a positive total.");
      return;
    }

    toast.info("Collection validated. Backend submission is pending.");
  }

  return (
    <div className="space-y-6">

      <Link
        href="/operator/requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-green-800"
      >
        <ArrowLeft size={18} /> Assigned requests
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-green-700">
            COLLECTION OPERATIONS
          </p>

          <h2 className="mt-2 text-3xl font-bold">{request.id}</h2>
        </div>

        <StatusBadge status={request.status} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">

        <div className="min-w-0 space-y-6">

          <section className="rounded-2xl border bg-white p-6">
            <h3 className="text-xl font-bold">Customer information</h3>

            <p className="mt-4 font-semibold">{request.customerName}</p>

            <div className="mt-5 flex gap-3">
              <MapPin className="shrink-0 text-green-800" />

              <div>
                <p className="font-semibold">{request.areaName}</p>
                <p className="mt-2 text-sm text-slate-500">
                  {request.address}
                </p>
              </div>
            </div>

            <div className="mt-5 flex gap-3">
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

            {request.description && (
              <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
                {request.description}
              </p>
            )}
          </section>

          <section className="rounded-2xl border bg-white p-6">
            <h3 className="mb-5 text-xl font-bold">Waste information</h3>

            {request.items.map(item => (
              <div
                key={item.categoryId}
                className="flex flex-wrap justify-between gap-3 border-t py-4"
              >
                <div>
                  <p className="font-semibold">{item.categoryName}</p>

                  <p className="mt-1 text-sm text-slate-500">
                    Estimated: {item.estimatedWeight} kg
                  </p>

                  {item.actualWeight !== undefined && (
                    <p className="mt-1 text-sm text-green-800">
                      Actual: {item.actualWeight} kg
                    </p>
                  )}
                </div>

                <strong className="text-sm">
                  BDT {item.pricePerKg}/kg
                </strong>
              </div>
            ))}
          </section>

          {canSchedule(request) && (
            <section className="space-y-5 rounded-2xl border bg-white p-6">
              <CalendarDays size={30} className="text-green-800" />

              <h3 className="text-xl font-bold">Schedule pickup</h3>

              <div>
                <label htmlFor="schedule-date" className="mb-2 block text-sm font-semibold">
                  Collection date
                </label>

                <input
                  id="schedule-date"
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="schedule-time" className="mb-2 block text-sm font-semibold">
                  Collection time
                </label>

                <select
                  id="schedule-time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className={inputClass}
                >
                  <option value="09:00-12:00">9 AM - 12 PM</option>
                  <option value="12:00-15:00">12 PM - 3 PM</option>
                  <option value="15:00-18:00">3 PM - 6 PM</option>
                </select>
              </div>

              <button
                onClick={validateSchedule}
                className="rounded-xl bg-[#14532d] px-6 py-3 font-semibold text-white"
              >
                Validate Schedule
              </button>
            </section>
          )}

          {canCollect(request) && (
            <section className="space-y-5 rounded-2xl border bg-white p-6">
              <Scale size={30} className="text-green-800" />

              <h3 className="text-xl font-bold">
                Record actual collected weight
              </h3>

              {request.items.map(item => (
                <div
                  key={item.categoryId}
                  className="space-y-3 rounded-xl border p-5"
                >
                  <p className="font-bold">{item.categoryName}</p>

                  <p className="text-sm text-slate-500">
                    Estimated: {item.estimatedWeight} kg
                  </p>

                  <label
                    htmlFor={`actual-${item.categoryId}`}
                    className="block text-sm font-semibold"
                  >
                    Actual weight (kg)
                  </label>

                  <input
                    id={`actual-${item.categoryId}`}
                    type="number"
                    min="0"
                    max="1000"
                    step="0.01"
                    value={weights[item.categoryId] ?? ""}
                    onChange={e => setWeights(previous => ({
                      ...previous,
                      [item.categoryId]: e.target.value,
                    }))}
                    className={inputClass}
                  />
                </div>
              ))}

              <div>
                <label htmlFor="collection-note" className="mb-2 block text-sm font-semibold">
                  Collection note (optional)
                </label>

                <textarea
                  id="collection-note"
                  rows={4}
                  maxLength={1000}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className={inputClass}
                />
              </div>

              <button
                onClick={validateCollection}
                className="rounded-xl bg-[#14532d] px-6 py-3 font-semibold text-white"
              >
                Validate Collection
              </button>
            </section>
          )}

          {canProcess(request) && (
            <section className="rounded-2xl border bg-white p-6">
              <h3 className="text-xl font-bold">
                Ready for recycling
              </h3>

              <p className="mt-3 text-sm text-slate-500">
                Payment is marked as paid in this preview record.
                Review recycling information in the processing module.
              </p>

              <Link
                href={`/operator/recycling?request=${encodeURIComponent(request.id)}`}
                className="mt-5 inline-flex rounded-xl bg-[#14532d] px-6 py-3 font-semibold text-white"
              >
                Record Recycling
              </Link>
            </section>
          )}

        </div>

        <aside className="space-y-5 xl:sticky xl:top-28">
          <section className="rounded-2xl border bg-white p-6">
            <Calculator size={28} className="text-green-800" />

            <h3 className="mt-4 text-xl font-bold">Collection summary</h3>

            <div className="mt-5 flex justify-between text-sm">
              <span>Estimated fee</span>
              <strong>BDT {request.estimatedFee.toFixed(2)}</strong>
            </div>

            {canCollect(request) && (
              <div className="mt-4 flex justify-between text-sm">
                <span>Actual weight</span>
                <strong>
                  {validWeights
                    ? `${Number(actualTotal.toFixed(2))} kg`
                    : "Invalid"}
                </strong>
              </div>
            )}

            <div className="mt-5 rounded-xl bg-green-50 p-5">
              <p className="text-xs font-bold text-green-800">
                {canCollect(request)
                  ? "FINAL FEE PREVIEW"
                  : "FINAL COLLECTION FEE"}
              </p>

              <p className="mt-2 text-3xl font-bold text-green-900">
                {canCollect(request)
                  ? validWeights
                    ? `BDT ${finalFee.toFixed(2)}`
                    : "Invalid"
                  : request.finalFee !== undefined
                    ? `BDT ${request.finalFee.toFixed(2)}`
                    : "Pending"}
              </p>
            </div>

            <div className="mt-5 flex gap-2 text-xs leading-5 text-slate-500">
              <Info size={17} className="shrink-0" />
              Final fees and status transitions require server verification.
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
