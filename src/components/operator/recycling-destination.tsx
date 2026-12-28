"use client";

import { useEffect, useState } from "react";

import {
  Building2,
  MapPin,
  Phone,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  getActiveRecyclingCenters,
} from "@/features/recycling-centers/recycling-center.api";

import type {
  ActiveRecyclingCenter,
} from "@/features/recycling-centers/recycling-center.types";

interface Props {
  centerId: string;
  notes: string;
  onCenterChange: (centerId: string) => void;
  onNotesChange: (notes: string) => void;
  onVerificationChange: (verified: boolean) => void;
  disabled?: boolean;
}

export default function RecyclingDestination({
  centerId,
  notes,
  onCenterChange,
  onNotesChange,
  onVerificationChange,
  disabled = false,
}: Props) {
  const [centers, setCenters] = useState<
    ActiveRecyclingCenter[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadCenters() {
      setLoading(true);
      setError("");

      try {
        const response =
          await getActiveRecyclingCenters();

        if (!active) return;

        setCenters(response.data);
      } catch (err) {
        if (!active) return;

        setCenters([]);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load recycling centers."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCenters();

    return () => {
      active = false;
    };
  }, [revision]);

  const selectedCenter = centers.find(
    (center) => center._id === centerId
  );

  useEffect(() => {
    onVerificationChange(
      !centerId ||
      (!loading && !error && Boolean(selectedCenter))
    );
  }, [
    centerId,
    loading,
    error,
    selectedCenter,
    onVerificationChange,
  ]);

  const unavailable =
    !loading &&
    !error &&
    Boolean(centerId) &&
    !selectedCenter;

  return (
    <section className="space-y-5 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900 sm:p-6">

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
            <Building2 size={22} />
          </div>

          <div>
            <h2 className="font-semibold">
              Recycling destination
            </h2>

            <p className="text-xs text-neutral-500">
              Select an active processing facility
            </p>
          </div>

        </div>

        <button
          type="button"
          aria-label="Refresh recycling centers"
          disabled={disabled || loading}
          onClick={() => setRevision((v) => v + 1)}
          className="rounded-xl border p-3 disabled:opacity-40"
        >
          <RefreshCw size={16} />
        </button>

      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border p-6 text-sm text-neutral-500">
          <Loader2
            size={18}
            className="animate-spin"
          />
          Loading active facilities...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            Unable to load facilities
          </div>

          <p className="text-xs">{error}</p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => setRevision((v) => v + 1)}
            className="rounded-lg border border-amber-300 px-3 py-2 text-xs font-medium"
          >
            Try again
          </button>
        </div>
      ) : (
        <label className="block space-y-2">

          <span className="text-sm font-medium">
            Recycling center (optional)
          </span>

          <select
            value={centerId}
            disabled={disabled}
            onChange={(event) =>
              onCenterChange(event.target.value)
            }
            className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-600 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option value="">
              No center assigned
            </option>

            {unavailable && (
              <option value={centerId} disabled>
                Previously selected center unavailable
              </option>
            )}

            {centers.map((center) => (
              <option
                key={center._id}
                value={center._id}
              >
                {center.name} - {center.city}
              </option>
            ))}
          </select>

          {centers.length === 0 && (
            <span className="block text-xs text-neutral-500">
              No active recycling centers are available.
            </span>
          )}

        </label>
      )}

      {centerId && (unavailable || error) && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <p>
            The selected center could not be verified.
            Refresh or remove the selection.
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onCenterChange("")}
            className="rounded-lg border border-amber-300 px-3 py-2 font-medium"
          >
            Remove center selection
          </button>
        </div>
      )}

      {!loading && !error && selectedCenter && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">

          <div className="flex items-center gap-2">
            <Building2 size={18} />

            <p className="font-semibold">
              {selectedCenter.name}
            </p>
          </div>

          <div className="flex items-start gap-2 text-xs">
            <MapPin size={16} className="shrink-0" />

            <span>
              {selectedCenter.address},
              {" "}{selectedCenter.city}
            </span>
          </div>

          {selectedCenter.contact && (
            <div className="flex items-center gap-2 text-xs">
              <Phone size={15} />

              <span>
                {selectedCenter.contact}
              </span>
            </div>
          )}

          <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800">
            Active facility
          </span>

        </div>
      )}

      <div className="space-y-2">

        <label
          htmlFor="recycling-processing-notes"
          className="text-sm font-medium"
        >
          Processing notes (optional)
        </label>

        <textarea
          id="recycling-processing-notes"
          rows={4}
          maxLength={1000}
          value={notes}
          disabled={disabled}
          onChange={(event) =>
            onNotesChange(event.target.value)
          }
          placeholder="Add sorting, recycling or disposal details..."
          className="w-full resize-y rounded-xl border border-neutral-200 bg-transparent px-3 py-3 text-sm outline-none focus:border-emerald-600 disabled:opacity-50 dark:border-neutral-700"
        />

        <p className="text-right text-xs text-neutral-500">
          {notes.length}/1000 characters
        </p>

      </div>

    </section>
  );
}
