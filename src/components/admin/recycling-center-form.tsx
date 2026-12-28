"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  Building2,
  X,
  Loader2,
  Save,
} from "lucide-react";

import { toast } from "sonner";

import {
  createRecyclingCenter,
  updateRecyclingCenter,
} from "@/features/recycling-centers/recycling-center.api";

import type {
  RecyclingCenter,
} from "@/features/recycling-centers/recycling-center.types";

interface Props {
  center?: RecyclingCenter;
  onClose: () => void;
  onSaved: () => void;
}

const fieldClass =
  "w-full rounded-xl border border-neutral-200 bg-transparent px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 dark:border-neutral-700";

export default function RecyclingCenterForm({
  center,
  onClose,
  onSaved,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const savingRef = useRef(false);

  const [name, setName] = useState(center?.name ?? "");
  const [city, setCity] = useState(center?.city ?? "");
  const [address, setAddress] = useState(center?.address ?? "");
  const [contact, setContact] = useState(center?.contact ?? "");
  const [description, setDescription] = useState(
    center?.description ?? ""
  );

  const [active, setActive] = useState(center?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (savingRef.current) return;

    setError("");

    const input = {
      name: name.trim(),
      city: city.trim(),
      address: address.trim(),
      contact: contact.trim(),
      description: description.trim(),
      active,
    };

    if (input.name.length < 2 || input.name.length > 120) {
      setError("Center name must contain 2-120 characters.");
      return;
    }

    if (input.city.length < 2 || input.city.length > 100) {
      setError("City must contain 2-100 characters.");
      return;
    }

    if (input.address.length < 3 || input.address.length > 500) {
      setError("Address must contain 3-500 characters.");
      return;
    }

    if (
      input.contact.length > 100 ||
      input.description.length > 1000
    ) {
      setError("Contact or description exceeds the allowed length.");
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      if (center) {
        await updateRecyclingCenter(center._id, {
          name: input.name,
          city: input.city,
          address: input.address,
          contact: input.contact,
          description: input.description
        });
      } else {
        await createRecyclingCenter(input);
      }

      toast.success(
        center
          ? "Recycling center updated"
          : "Recycling center created"
      );

      onSaved();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save recycling center"
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="recycling-center-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!savingRef.current) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-24px)] max-w-xl overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-0 text-neutral-900 shadow-2xl backdrop:bg-black/50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
    >
      <div className="flex items-start gap-4 border-b border-neutral-200 p-5 dark:border-neutral-700 sm:p-6">
        <div className="rounded-2xl bg-[#123B2B] p-3 text-[#C4EE91]">
          <Building2 size={24} />
        </div>

        <div className="flex-1">
          <h2
            id="recycling-center-form-title"
            className="text-lg font-bold"
          >
            {center ? "Edit Recycling Center" : "Add Recycling Center"}
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            Manage facility information and availability.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close form"
          disabled={saving}
          onClick={onClose}
          className="rounded-lg p-2 hover:bg-neutral-100 disabled:opacity-40 dark:hover:bg-neutral-800"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-5 sm:p-6"
      >
        <fieldset disabled={saving} className="space-y-5">
          <label className="block space-y-2">
            <span className="text-sm font-medium">
              Center name *
            </span>

            <input
              autoFocus
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Facility name"
              className={fieldClass}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="text-sm font-medium">
                City *
              </span>

              <input
                required
                minLength={2}
                maxLength={100}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Khulna"
                className={fieldClass}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                Contact
              </span>

              <input
                type="tel"
                maxLength={100}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Phone number"
                className={fieldClass}
              />
            </label>
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-medium">
              Full address *
            </span>

            <textarea
              required
              minLength={3}
              maxLength={500}
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={fieldClass}
              placeholder="Complete facility address"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">
              Description
            </span>

            <textarea
              maxLength={1000}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={fieldClass}
              placeholder="Facility details and capabilities"
            />

            <span className="block text-right text-xs text-neutral-500">
              {description.length}/1000
            </span>
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-700">
            <input
              type="checkbox"
              disabled={Boolean(center)}
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-5 w-5 accent-emerald-700"
            />

            <span>
              <span className="block text-sm font-semibold">
                Active facility
              </span>

              <span className="block text-xs text-neutral-500">
                {center
                  ? "Change availability from Performance"
                  : "Available for operator selection"}
              </span>
            </span>
          </label>
        </fieldset>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-700">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-xl border px-4 py-3 text-sm font-medium disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B2B] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {saving
              ? "Saving..."
              : center
                ? "Save Changes"
                : "Create Center"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
