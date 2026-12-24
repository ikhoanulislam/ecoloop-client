"use client";

import { useEffect, useState } from "react";
import { Recycle, Leaf, Info } from "lucide-react";
import { toast } from "sonner";

import { operatorRequests } from "@/data/operator-requests";
import { canProcess } from "@/features/operator/business-rules";
import EmptyState from "@/components/dashboard/empty-state";

type MaterialEntry = {
  recycled: string;
  reused: string;
  disposed: string;
};

const inputClass =
  "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-green-700";

const eligibleRequests = operatorRequests.filter(canProcess);

export default function RecyclingManager() {
  const [requestId, setRequestId] = useState("");
  const [entries, setEntries] = useState<Record<string, MaterialEntry>>({});
  const [center, setCenter] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("request");

    if (eligibleRequests.some(r => r.id === id)) {
      setRequestId(id!);
    }
  }, []);

  const request = eligibleRequests.find(r => r.id === requestId);

  const collected = request?.items.reduce(
    (sum, item) => sum + (item.actualWeight ?? 0), 0
  ) ?? 0;

  function updateEntry(
    categoryId: string,
    field: keyof MaterialEntry,
    value: string
  ) {
    setEntries(previous => ({
      ...previous,
      [categoryId]: {
        ...(previous[categoryId] ?? {
          recycled: "",
          reused: "",
          disposed: "",
        }),
        [field]: value,
      },
    }));
  }

  const totals = Object.values(entries).reduce(
    (sum, entry) => ({
      recycled: sum.recycled + Number(entry.recycled || 0),
      reused: sum.reused + Number(entry.reused || 0),
      disposed: sum.disposed + Number(entry.disposed || 0),
    }),
    { recycled: 0, reused: 0, disposed: 0 }
  );

  const recoveryRate = collected > 0
    ? (totals.recycled + totals.reused) / collected * 100
    : 0;

  const valid = Boolean(request) && request!.items.every(item => {
    const entry = entries[item.categoryId];

    if (!entry || item.actualWeight === undefined) return false;

    const raw = Object.values(entry);

    if (raw.some(value => value.trim() === "")) return false;

    const values = raw.map(Number);

    if (values.some(value => !Number.isFinite(value) || value < 0))
      return false;

    return Math.abs(
      values.reduce((a, b) => a + b, 0) - item.actualWeight
    ) < 0.000001;
  });

  function validateRecycling() {
    if (!valid) {
      toast.error("Every category must have a valid material balance.");
      return;
    }

    toast.info("Recycling data validated. Backend submission is pending.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Recycling Management</h2>

        <p className="mt-2 text-slate-500">
          Record waste recovery and responsible disposal.
        </p>
      </div>

      {eligibleRequests.length === 0 ? (
        <EmptyState
          title="No requests ready for processing"
          description="Eligible collection records will appear here after verified payment."
        />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">

          <section className="space-y-6 rounded-2xl border bg-white p-6">
            <Recycle size={32} className="text-green-800" />

            <div>
              <label htmlFor="recycling-request" className="mb-2 block text-sm font-semibold">
                Select collection request
              </label>

              <select
                id="recycling-request"
                value={requestId}
                onChange={e => {
                  setRequestId(e.target.value);
                  setEntries({});
                }}
                className={inputClass}
              >
                <option value="">Select a request</option>

                {eligibleRequests.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.id} - {item.customerName}
                  </option>
                ))}
              </select>
            </div>

            {request && (
              <>
                {request.items.map(item => (
                  <article
                    key={item.categoryId}
                    className="space-y-4 rounded-xl border p-5"
                  >
                    <div className="flex flex-wrap justify-between gap-3">
                      <h3 className="font-bold">{item.categoryName}</h3>

                      <span className="text-sm text-green-800">
                        Collected: {item.actualWeight ?? 0} kg
                      </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      {(["recycled", "reused", "disposed"] as const).map(field => (
                        <div key={field}>
                          <label
                            htmlFor={`${item.categoryId}-${field}`}
                            className="mb-2 block text-sm font-semibold capitalize"
                          >
                            {field} (kg)
                          </label>

                          <input
                            id={`${item.categoryId}-${field}`}
                            type="number"
                            min="0"
                            step="0.01"
                            max={item.actualWeight ?? 0}
                            value={entries[item.categoryId]?.[field] ?? ""}
                            onChange={e => updateEntry(
                              item.categoryId,
                              field,
                              e.target.value
                            )}
                            className={inputClass}
                          />
                        </div>
                      ))}
                    </div>
                  </article>
                ))}

                <div>
                  <label htmlFor="center" className="mb-2 block text-sm font-semibold">
                    Recycling center (optional)
                  </label>

                  <select
                    id="center"
                    value={center}
                    onChange={e => setCenter(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Not selected</option>
                    <option value="demo-center-1">
                      Demo Material Recovery Center
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="processing-notes" className="mb-2 block text-sm font-semibold">
                    Processing notes
                  </label>

                  <textarea
                    id="processing-notes"
                    rows={4}
                    maxLength={1000}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <button
                  disabled={!valid}
                  onClick={validateRecycling}
                  className="rounded-xl bg-[#14532d] px-6 py-3 font-semibold text-white disabled:opacity-40"
                >
                  Validate Processing
                </button>
              </>
            )}
          </section>

          <aside className="space-y-5 rounded-2xl border bg-white p-6 xl:sticky xl:top-28">
            <Leaf size={30} className="text-green-800" />

            <h3 className="text-xl font-bold">Recovery summary</h3>

            {[
              ["Collected", collected],
              ["Recycled", totals.recycled],
              ["Reused", totals.reused],
              ["Disposed", totals.disposed],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span>{label}</span>
                <strong>{Number(Number(value).toFixed(2))} kg</strong>
              </div>
            ))}

            <div className="rounded-xl bg-green-50 p-5">
              <p className="text-xs font-bold text-green-800">
                RECOVERY RATE
              </p>

              <p className="mt-2 text-3xl font-bold text-green-900">
                {valid ? `${recoveryRate.toFixed(1)}%` : "--"}
              </p>
            </div>

            <div className="flex gap-2 text-xs leading-5 text-slate-500">
              <Info size={17} className="shrink-0" />
              All collected material must be accounted for before processing.
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
