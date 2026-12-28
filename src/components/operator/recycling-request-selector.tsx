"use client";

import { useEffect, useState } from "react";
import {
  Recycle,
  Package,
  MapPin,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
} from "lucide-react";

import {
  getOperatorRequests,
} from "@/features/requests/operator-request.api";

import type {
  WasteRequest,
} from "@/features/requests/request.types";

interface Props {
  selectedId?: string;
  onSelect: (request: WasteRequest) => void;
  disabled?: boolean;
}

export default function RecyclingRequestSelector({
  selectedId,
  onSelect,
  disabled = false,
}: Props) {
  const [requests, setRequests] = useState<WasteRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const response = await getOperatorRequests({
          status: "PAID",
          search: query,
          page,
          limit: 6,
          sort: "newest",
        });

        if (!active) return;

        const lastPage = Math.max(
          1,
          response.pagination.totalPages
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setRequests(
          response.data.filter(
            (request) =>
              request.status === "PAID" &&
              request.paymentStatus === "PAID" &&
              request.processingStatus === "PENDING"
          )
        );

        setTotalPages(lastPage);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load recycling requests"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [page, query, revision]);

  return (
    <section className="space-y-5 rounded-2xl border border-black/5 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-neutral-900 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
            <Recycle size={22} />
          </div>

          <div>
            <h2 className="font-semibold">
              Ready for recycling
            </h2>

            <p className="text-xs text-neutral-500">
              Assigned and payment-verified collections
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Refresh requests"
          disabled={loading || disabled}
          onClick={() => setRevision((v) => v + 1)}
          className="rounded-xl border p-3 disabled:opacity-40"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3 dark:border-neutral-700">
        <Search size={18} className="text-neutral-400" />

        <input
          aria-label="Search paid requests"
          value={search}
          maxLength={100}
          disabled={disabled}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search paid requests..."
          className="w-full bg-transparent py-3 text-sm outline-none"
        />
      </label>

      {loading ? (
        <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-neutral-500">
          <Loader2 size={20} className="animate-spin" />
          Loading requests...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 p-5 text-sm"
        >
          <p className="text-red-600">{error}</p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => setRevision((v) => v + 1)}
            className="mt-3 rounded-lg border px-3 py-2"
          >
            Try again
          </button>
        </div>
      ) : requests.length === 0 ? (
        <div className="py-10 text-center">
          <Package
            size={36}
            className="mx-auto text-neutral-400"
          />

          <h3 className="mt-3 font-semibold">
            No eligible requests on this page
          </h3>

          <p className="mt-2 text-sm text-neutral-500">
            Payment-verified collections will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {requests.map((request) => {
            const selected = selectedId === request._id;

            const weight = request.items.reduce(
              (sum, item) => sum + (item.actualWeight ?? 0),
              0
            );

            return (
              <button
                key={request._id}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => onSelect(request)}
                className={`rounded-2xl border p-4 text-left transition-colors disabled:opacity-50 ${
                  selected
                    ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950"
                    : "border-neutral-200 hover:border-emerald-500 dark:border-neutral-700"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="break-all text-sm font-semibold">
                    {request.requestNumber}
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800">
                    <CheckCircle2 size={13} />
                    Paid
                  </span>
                </div>

                <p className="mt-3 text-sm font-medium">
                  {request.customerName}
                </p>

                <p className="mt-2 flex items-center gap-2 text-xs text-neutral-500">
                  <MapPin size={14} className="shrink-0" />
                  {request.areaName}, {request.city}
                </p>

                <div className="mt-4 flex items-end justify-between gap-3 border-t pt-3">
                  <div>
                    <p className="text-xs text-neutral-500">
                      Collected weight
                    </p>

                    <p className="text-xl font-bold">
                      {weight.toFixed(2)} kg
                    </p>
                  </div>

                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {selected ? "Selected" : "Select request"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4">
          <button
            type="button"
            aria-label="Previous page"
            disabled={disabled || page <= 1}
            onClick={() => setPage((v) => v - 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          <p className="text-xs text-neutral-500">
            Page {page} of {totalPages}
          </p>

          <button
            type="button"
            aria-label="Next page"
            disabled={disabled || page >= totalPages}
            onClick={() => setPage((v) => v + 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
