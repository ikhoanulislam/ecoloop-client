"use client";

import { useEffect, useRef, useState } from "react";

import {
  Factory,
  X,
  RefreshCw,
  Recycle,
  ShieldCheck,
  Loader2
} from "lucide-react";

import { toast } from "sonner";

import {
  getCenterPerformance,
  setRecyclingCenterStatus
} from "@/features/recycling-centers/recycling-center.api";

import type {
  RecyclingCenter,
  CenterPerformance
} from "@/features/recycling-centers/recycling-center.types";

type Props = {
  center: RecyclingCenter;
  onClose: () => void;
  onUpdated: () => void;
};

const format = (value: number) =>
  value.toLocaleString("en-BD", {
    maximumFractionDigits: 2
  });

export default function CenterPerformanceDialog({
  center,
  onClose,
  onUpdated
}: Props) {

  const dialogRef = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);

  const [data, setData] =
    useState<CenterPerformance | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  useEffect(() => {

    const controller = new AbortController();
    let cancelled = false;

    async function load() {

      setLoading(true);
      setError("");
      setData(null);

      try {

        const result = await getCenterPerformance(
          center._id,
          controller.signal
        );

        if (!cancelled) setData(result.data);

      } catch (error) {

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load performance."
          );
        }

      } finally {

        if (!cancelled) setLoading(false);

      }

    }

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };

  }, [center._id, revision]);

  const active = data?.active ?? center.active;

  function refresh() {
    setLoading(true);
    setRevision(value => value + 1);
  }

  async function changeStatus() {

    if (!data || loading || error || lock.current) return;

    lock.current = true;
    setSaving(true);
    setMutationError("");

    try {

      await setRecyclingCenterStatus(
        center._id,
        !active
      );

      toast.success(
        active
          ? "Recycling center deactivated."
          : "Recycling center activated."
      );

      onUpdated();

    } catch (error) {

      setMutationError(
        error instanceof Error
          ? error.message
          : "Unable to update center status."
      );

      refresh();

    } finally {

      lock.current = false;
      setSaving(false);

    }

  }

  const metrics = data ? [
    ["Processed pickups", format(data.processedRequests)],
    ["Collected waste", `${format(data.totalCollected)} kg`],
    ["Recovered waste", `${format(data.totalRecovered)} kg`],
    ["Recovery rate", `${format(data.recoveryRate)}%`]
  ] : [];

  const materials = data ? [
    {
      name: "Recycled",
      weight: data.totalRecycled,
      color: "#28724d"
    },
    {
      name: "Reused",
      weight: data.totalReused,
      color: "#a5ce79"
    },
    {
      name: "Disposed",
      weight: data.totalDisposed,
      color: "#a1a1aa"
    }
  ] : [];

  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="center-performance-title"
      onCancel={event => {
        event.preventDefault();
        if (!lock.current) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-24px)] max-w-xl overflow-y-auto rounded-3xl border bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
    >

      <header className="bg-[#123b2b] p-6 text-white">

        <div className="flex items-center justify-between">

          <Recycle size={26} className="text-[#c4ee91]"/>

          <button
            autoFocus
            type="button"
            aria-label="Close performance"
            disabled={saving}
            onClick={() => {
              if (!lock.current) onClose();
            }}
            className="rounded-lg p-2 hover:bg-white/10"
          >
            <X size={20}/>
          </button>

        </div>

        <h2
          id="center-performance-title"
          className="mt-4 text-2xl font-semibold"
        >
          Center performance
        </h2>

        <p className="mt-1 text-sm text-green-100">
          Material recovery and facility availability
        </p>

      </header>

      <div className="space-y-5 p-5 sm:p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-green-100 p-3 text-green-900">
            <Factory size={24}/>
          </div>

          <div className="min-w-0 flex-1">
            <p className="break-words font-semibold">
              {data?.centerName ?? center.name}
            </p>
            <p className="text-sm text-slate-500">
              {data?.city ?? center.city}
            </p>
          </div>

          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            active
              ? "bg-green-100 text-green-800"
              : "bg-slate-100 text-slate-600"
          }`}>
            {active ? "Active" : "Inactive"}
          </span>

        </div>

        <div className="flex items-center justify-between">

          <h3 className="text-sm font-semibold">
            Lifetime performance
          </h3>

          <button
            type="button"
            aria-label="Refresh performance"
            disabled={loading || saving}
            onClick={refresh}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
          </button>

        </div>

        {loading ? (

          <div aria-busy="true" className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>

        ) : error ? (

          <div role="alert" className="rounded-xl border border-red-200 p-4 text-sm text-red-700 dark:text-red-300">
            <p>{error}</p>
            <button
              type="button"
              onClick={refresh}
              className="mt-3 font-semibold underline"
            >
              Try again
            </button>
          </div>

        ) : data && (

          <>

            <div className="grid grid-cols-2 gap-3">

              {metrics.map(([label, value]) => (

                <div
                  key={label}
                  className="rounded-2xl border p-4 dark:border-slate-700"
                >
                  <p className="break-words text-xl font-semibold">
                    {value}
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {label}
                  </p>
                </div>

              ))}

            </div>

            <div className="space-y-3 rounded-2xl border p-4 dark:border-slate-700">

              <h3 className="text-sm font-semibold">
                Material distribution
              </h3>

              <div className="flex h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                {materials.map(material => (

                  <div
                    key={material.name}
                    style={{
                      backgroundColor: material.color,
                      width: `${data.totalCollected > 0
                        ? material.weight / data.totalCollected * 100
                        : 0}%`
                    }}
                  />

                ))}

              </div>

              {materials.map(material => (

                <div
                  key={material.name}
                  className="flex items-center justify-between text-sm"
                >

                  <div className="flex items-center gap-2">

                    <span
                      className="h-3 w-3 rounded"
                      style={{
                        backgroundColor: material.color
                      }}
                    />

                    {material.name}

                  </div>

                  <span className="font-medium">
                    {format(material.weight)} kg
                  </span>

                </div>

              ))}

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last processed: {data.lastProcessedAt
                  ? new Date(data.lastProcessedAt).toLocaleString(
                      "en-BD",
                      { timeZone: "Asia/Dhaka" }
                    )
                  : "No recycling activity yet"}
              </p>

            </div>

            <div className="flex gap-3 rounded-xl bg-green-50 p-4 text-green-900 dark:bg-green-950 dark:text-green-200">

              <ShieldCheck size={22} className="shrink-0"/>

              <div>

                <p className="text-sm font-semibold">
                  Historical records protected
                </p>

                <p className="mt-1 text-xs leading-relaxed">
                  {active
                    ? "Deactivation removes this facility from new operator selections. Existing recycling records remain intact."
                    : "Activation makes this facility available for operator selection again."}
                </p>

              </div>

            </div>

          </>

        )}

        {mutationError && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
            {mutationError}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">

          <button
            type="button"
            disabled={saving}
            onClick={() => {
              if (!lock.current) onClose();
            }}
            className="rounded-xl border px-4 py-3 text-sm font-semibold disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!data || loading || saving || Boolean(error)}
            onClick={() => void changeStatus()}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-40 ${
              active ? "bg-red-700" : "bg-[#123b2b]"
            }`}
          >
            {saving && <Loader2 size={16} className="animate-spin"/>}
            {saving ? "Updating..." : active ? "Deactivate" : "Activate"}
          </button>

        </div>

      </div>

    </dialog>

  );

}
