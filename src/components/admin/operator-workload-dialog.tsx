"use client";

import { useEffect, useRef, useState } from "react";

import {
  X,
  Users,
  Truck,
  Recycle,
  ClipboardList,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Loader2
} from "lucide-react";

import { toast } from "sonner";

import {
  getOperatorWorkload,
  updateOperatorStatus
} from "@/features/operators/operator.api";

import type {
  Operator,
  OperatorWorkload
} from "@/features/operators/operator.types";

type Props = {

  operator: Operator;

  onClose: () => void;

  onUpdated: () => void;

};

export default function OperatorWorkloadDialog({

  operator,

  onClose,

  onUpdated

}: Props) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeRef = useRef<HTMLButtonElement>(null);

  const lock = useRef(false);

  const [workload, setWorkload] =
    useState<OperatorWorkload | null>(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [mutationError, setMutationError] = useState("");

  const [revision, setRevision] = useState(0);

  const activating = operator.active === false;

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

      setWorkload(null);

      try {

        const result = await getOperatorWorkload(

          operator._id,

          controller.signal

        );

        if (!cancelled) {

          setWorkload(result.data);

        }

      } catch (error) {

        if (!cancelled) {

          setError(

            error instanceof Error

              ? error.message

              : "Unable to load operator workload."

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

  }, [operator._id, revision]);

  const permitted =

    !loading &&

    !error &&

    workload !== null &&

    (activating || workload.canDeactivate);

  async function confirm() {

    if (!permitted || lock.current) return;

    lock.current = true;

    setSaving(true);

    setMutationError("");

    try {

      await updateOperatorStatus(

        operator._id,

        activating

      );

      toast.success(

        activating

          ? "Operator activated successfully."

          : "Operator deactivated successfully."

      );

      onUpdated();

    } catch (error) {

      setMutationError(

        error instanceof Error

          ? error.message

          : "Unable to update operator status."

      );

      setRevision(value => value + 1);

    } finally {

      lock.current = false;

      setSaving(false);

    }

  }

  const metrics = workload ? [

    {

      label: "Total assigned",

      value: workload.totalAssigned,

      Icon: ClipboardList

    },

    {

      label: "Outstanding",

      value: workload.outstandingAssignments,

      Icon: Truck

    },

    {

      label: "Completed",

      value: workload.completedRequests,

      Icon: CheckCircle2

    },

    {

      label: "Pending recycling",

      value: workload.pendingRecycling,

      Icon: Recycle

    }

  ] : [];

  return (

    <dialog

      ref={dialogRef}

      aria-labelledby="operator-workload-title"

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

            Workforce management

          </p>

          <button

            ref={closeRef}

            type="button"

            aria-label="Close operator details"

            disabled={saving}

            onClick={onClose}

            className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-40"

          >

            <X size={20}/>

          </button>

        </div>

        <h2

          id="operator-workload-title"

          className="mt-3 text-2xl font-semibold"

        >

          Operator overview

        </h2>

        <p className="mt-1 text-sm text-green-100">

          Review workload before changing account access.

        </p>

      </header>

      <div className="space-y-5 p-5 sm:p-6">

        <div className="flex items-center gap-3">

          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-green-100 text-green-900">

            <Users size={24}/>

          </div>

          <div className="min-w-0 flex-1">

            <p className="break-words font-semibold">

              {operator.name}

            </p>

            <p className="break-all text-xs text-slate-500 dark:text-slate-400">

              {operator.email}

            </p>

          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">

            {activating ? "Inactive" : "Active"}

          </span>

        </div>

        <div className="flex items-center justify-between">

          <h3 className="text-sm font-semibold">

            Workload statistics

          </h3>

          <button

            type="button"

            aria-label="Refresh workload"

            disabled={loading || saving}

            onClick={() => setRevision(value => value + 1)}

            className="rounded-lg border p-2 disabled:opacity-40"

          >

            <RefreshCw

              size={16}

              className={loading ? "animate-spin" : ""}

            />

          </button>

        </div>

        {loading ? (

          <div

            aria-busy="true"

            className="grid grid-cols-2 gap-3"

          >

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

              onClick={() => setRevision(value => value + 1)}

              className="mt-3 font-semibold underline"

            >

              Retry workload check

            </button>

          </div>

        ) : (

          <div className="grid grid-cols-2 gap-3">

            {metrics.map(({ label, value, Icon }) => (

              <div

                key={label}

                className="rounded-2xl border p-4 dark:border-slate-700"

              >

                <Icon

                  size={20}

                  className="text-green-700 dark:text-green-400"

                />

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

        {workload && !loading && !error && (

          <div className={`flex gap-3 rounded-xl p-4 ${

            permitted

              ? "bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-200"

              : "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200"

          }`}>

            {permitted

              ? <ShieldCheck size={22} className="shrink-0"/>

              : <ShieldAlert size={22} className="shrink-0"/>

            }

            <div>

              <p className="text-sm font-semibold">

                {activating

                  ? "Account can be restored"

                  : permitted

                    ? "Eligible for deactivation"

                    : "Deactivation restricted"}

              </p>

              <p className="mt-1 text-xs leading-relaxed">

                {permitted

                  ? "Existing pickup and recycling records will remain preserved."

                  : "Resolve outstanding pickup and recycling responsibilities first."}

              </p>

              <p className="mt-2 text-xs">

                Pending recycling is included in outstanding assignments.

              </p>

            </div>

          </div>

        )}

        {mutationError && (

          <p

            role="alert"

            className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200"

          >

            {mutationError}

          </p>

        )}

        <div className="grid grid-cols-2 gap-3">

          <button

            type="button"

            disabled={saving}

            onClick={onClose}

            className="rounded-xl border px-4 py-3 text-sm font-semibold disabled:opacity-40"

          >

            Cancel

          </button>

          <button

            type="button"

            disabled={!permitted || saving}

            onClick={() => void confirm()}

            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-40 ${

              activating

                ? "bg-[#123b2b]"

                : "bg-red-700"

            }`}

          >

            {saving && (

              <Loader2 size={16} className="animate-spin"/>

            )}

            {saving

              ? "Updating..."

              : activating

                ? "Activate"

                : "Deactivate"}

          </button>

        </div>

      </div>

    </dialog>

  );

}
