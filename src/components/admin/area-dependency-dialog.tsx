"use client";

import { useEffect, useRef, useState } from "react";

import {
  MapPin,
  X,
  Truck,
  ClipboardList,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  RefreshCw,
  Loader2
} from "lucide-react";

import { toast } from "sonner";

import {
  getAreaDependencies,
  updateArea
} from "@/features/areas/area.api";

import type {
  ServiceArea,
  AreaDependencies
} from "@/features/areas/area.types";

type Props = {
  area: ServiceArea;
  onClose: () => void;
  onUpdated: () => void;
};

export default function AreaDependencyDialog({
  area,
  onClose,
  onUpdated
}: Props) {

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lock = useRef(false);

  const [data, setData] =
    useState<AreaDependencies | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();
    closeRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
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

        const result = await getAreaDependencies(
          area._id,
          controller.signal
        );

        if (!cancelled) {
          setData(result.data);
        }

      } catch (error) {

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load area statistics."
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

  }, [area._id, revision]);

  const active = data?.active ?? area.active;

  const permitted = Boolean(data) && !loading && !error;

  const completionRate = data?.totalRequests
    ? data.completedRequests / data.totalRequests * 100
    : 0;

  async function confirm() {

    if (!permitted || lock.current) return;

    lock.current = true;
    setSaving(true);
    setMutationError("");

    try {

      // Explicit status update, never permanent deletion.
      await updateArea(area._id, {
        active: !active
      });

      toast.success(
        active
          ? "Service area deactivated."
          : "Service area activated."
      );

      onUpdated();

    } catch (error) {

      setMutationError(
        error instanceof Error
          ? error.message
          : "Unable to update area status."
      );

      setRevision(value => value + 1);

    } finally {

      lock.current = false;
      setSaving(false);

    }

  }

  const metrics = data ? [
    {
      label: "Total pickups",
      value: data.totalRequests,
      Icon: ClipboardList
    },
    {
      label: "Outstanding",
      value: data.outstandingRequests,
      Icon: Truck
    },
    {
      label: "Completed",
      value: data.completedRequests,
      Icon: CheckCircle2
    },
    {
      label: "Cancelled / rejected",
      value: data.cancelledRequests + data.rejectedRequests,
      Icon: XCircle
    }
  ] : [];

  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="area-overview-title"
      onCancel={event => {
        event.preventDefault();
        if (!lock.current) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      style={{ maxHeight: "90dvh" }}
    >

      <header className="bg-[#123b2b] p-5 text-white sm:p-6">

        <div className="flex items-center justify-between gap-3">

          <p className="text-xs font-semibold uppercase tracking-widest text-[#c4ee91]">
            Coverage management
          </p>

          <button
            ref={closeRef}
            type="button"
            aria-label="Close area overview"
            disabled={saving}
            onClick={() => {
              if (!lock.current) onClose();
            }}
            className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-40"
          >
            <X size={20}/>
          </button>

        </div>

        <h2 id="area-overview-title" className="mt-3 text-2xl font-semibold">
          Service area overview
        </h2>

        <p className="mt-1 text-sm text-green-100">
          Review collection activity and service availability.
        </p>

      </header>

      <div className="space-y-5 p-5 sm:p-6">

        <div className="flex items-center gap-3">

          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-green-100 text-green-900">
            <MapPin size={24}/>
          </div>

          <div className="min-w-0 flex-1">

            <p className="break-words font-semibold">
              {data?.areaName ?? area.name}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {data?.city ?? area.city}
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
            Collection statistics
          </h3>

          <button
            type="button"
            aria-label="Refresh statistics"
            disabled={loading || saving}
            onClick={() => {
              setLoading(true);
              setRevision(value => value + 1);
            }}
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
              onClick={() => {
                setLoading(true);
                setRevision(value => value + 1);
              }}
              className="mt-3 font-semibold underline"
            >
              Retry
            </button>

          </div>

        ) : (

          <div className="grid grid-cols-2 gap-3">

            {metrics.map(({ label, value, Icon }) => (

              <div
                key={label}
                className="rounded-2xl border p-4 dark:border-slate-700"
              >

                <Icon size={20} className="text-green-700 dark:text-green-400"/>

                <p className="mt-3 text-2xl font-semibold">
                  {value.toLocaleString()}
                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {label}
                </p>

              </div>

            ))}

          </div>

        )}

        {data && !loading && !error && (

          <>

            <div className="space-y-2">

              <div className="flex justify-between text-sm">

                <span>Completion rate</span>

                <span className="font-semibold">
                  {data.totalRequests
                    ? `${completionRate.toFixed(1)}%`
                    : "No pickups yet"}
                </span>

              </div>

              <div
                role="progressbar"
                aria-label="Collection completion rate"
                aria-valuenow={completionRate}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <div
                  className="h-full rounded-full bg-[#28724d] transition-all"
                  style={{ width: `${completionRate}%` }}
                />
              </div>

            </div>

            <div className="flex gap-3 rounded-xl bg-green-50 p-4 text-green-900 dark:bg-green-950 dark:text-green-200">

              <ShieldCheck size={22} className="shrink-0"/>

              <div>

                <p className="text-sm font-semibold">
                  Historical records protected
                </p>

                <p className="mt-1 text-xs leading-relaxed">
                  {active
                    ? "Deactivation prevents new pickup requests in this area. Existing requests and historical records remain preserved."
                    : "Activation makes this service area available for new customer pickups."}
                </p>

                <p className="mt-2 text-xs">
                  {data.hasHistoricalRecords
                    ? "This area contains existing pickup records."
                    : "No existing pickup records found."}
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
            disabled={!permitted || saving}
            onClick={() => void confirm()}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-40 ${
              active ? "bg-red-700" : "bg-[#123b2b]"
            }`}
          >

            {saving && (
              <Loader2 size={16} className="animate-spin"/>
            )}

            {saving
              ? "Updating..."
              : active
                ? "Deactivate"
                : "Activate"}

          </button>

        </div>

      </div>

    </dialog>

  );

}
