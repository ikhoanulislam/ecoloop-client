"use client";

import { useEffect, useRef } from "react";

import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  X
} from "lucide-react";

import type {
  Category
} from "../../features/categories/category.types";

type Props = {

  category: Category;

  busy: boolean;

  error: string;

  onCancel: () => void;

  onConfirm: () => void;

};

export default function CategoryStatusDialog({

  category,

  busy,

  error,

  onCancel,

  onConfirm

}: Props) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {

    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    cancelRef.current?.focus();

    return () => {

      if (dialog.open) dialog.close();

    };

  }, []);

  const deactivating = category.active;

  const ActionIcon = deactivating
    ? ShieldAlert
    : CheckCircle2;

  return (

    <dialog

      ref={dialogRef}

      aria-labelledby="category-status-title"

      aria-describedby="category-status-description"

      onCancel={event => {

        event.preventDefault();

        if (!busy) onCancel();

      }}

      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"

      style={{ maxHeight: "90dvh" }}

    >

      <div className="space-y-5 p-5 sm:p-7">

        <div className="flex items-start justify-between">

          <div className={`rounded-2xl p-4 ${

            deactivating

              ? "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"

              : "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300"

          }`}>

            <ActionIcon size={28} />

          </div>

          <button

            type="button"

            aria-label="Close confirmation"

            disabled={busy}

            onClick={onCancel}

            className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"

          >

            <X size={20} />

          </button>

        </div>

        <div>

          <h2

            id="category-status-title"

            className="text-xl font-bold tracking-tight"

          >

            {deactivating

              ? "Deactivate category?"

              : "Activate category?"}

          </h2>

          <p

            id="category-status-description"

            className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400"

          >

            {deactivating

              ? "This material will be hidden from new pickup requests."

              : "This material will become available for new pickup requests."}

          </p>

        </div>

        <div className="space-y-3 rounded-2xl border bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800">

          <div className="flex justify-between gap-3">

            <span className="text-slate-500 dark:text-slate-400">
              Category
            </span>

            <span className="break-all text-right font-semibold">
              {category.name}
            </span>

          </div>

          <div className="flex justify-between gap-3">

            <span className="text-slate-500 dark:text-slate-400">
              Collection rate
            </span>

            <span className="font-semibold">
              BDT {category.pricePerKg.toFixed(2)}/kg
            </span>

          </div>

          <div className="flex justify-between gap-3">

            <span className="text-slate-500 dark:text-slate-400">
              Current status
            </span>

            <span className="font-semibold">

              {category.active ? "Active" : "Inactive"}

            </span>

          </div>

        </div>

        <div className="flex gap-3 rounded-xl bg-green-50 p-4 text-green-900 dark:bg-green-950 dark:text-green-200">

          <ShieldCheck size={21} className="shrink-0" />

          <div>

            <p className="text-sm font-semibold">

              Historical data protected

            </p>

            <p className="mt-1 text-xs leading-relaxed">

              Existing pickup requests, pricing snapshots
              and recycling records will remain unchanged.

            </p>

          </div>

        </div>

        {error && (

          <p

            role="alert"

            className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200"

          >

            {error}

          </p>

        )}

        <div className="grid grid-cols-2 gap-3">

          <button

            ref={cancelRef}

            type="button"

            disabled={busy}

            onClick={onCancel}

            className="rounded-xl border px-4 py-3 text-sm font-semibold disabled:opacity-40 dark:border-slate-700"

          >

            Cancel

          </button>

          <button

            type="button"

            disabled={busy}

            onClick={onConfirm}

            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 ${

              deactivating

                ? "bg-red-700 hover:bg-red-800"

                : "bg-[#123B2B] hover:bg-green-900"

            }`}

          >

            {busy && (

              <Loader2 size={16} className="animate-spin" />

            )}

            {busy

              ? "Updating..."

              : deactivating

                ? "Deactivate"

                : "Activate"}

          </button>

        </div>

      </div>

    </dialog>

  );

}
