"use client";

import { useEffect, useState } from "react";

import {
  Factory,
  Plus,
  Search,
  Pencil,
  MapPin,
  Phone,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  BarChart3
} from "lucide-react";

import { getRecyclingCenters } from "@/features/recycling-centers/recycling-center.api";

import type {
  RecyclingCenter,
  RecyclingCenterQuery
} from "@/features/recycling-centers/recycling-center.types";

import RecyclingCenterForm from "./recycling-center-form";
import CenterPerformanceDialog from "./center-performance-dialog";

type Modal =
  | { kind: "create" }
  | { kind: "edit"; center: RecyclingCenter }
  | { kind: "performance"; center: RecyclingCenter }
  | null;

export default function RecyclingCenterManager() {

  const [rows, setRows] = useState<RecyclingCenter[]>([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] =
    useState<NonNullable<RecyclingCenterQuery["status"]>>("all");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [revision, setRevision] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modal, setModal] = useState<Modal>(null);

  function reload() {
    setRevision(value => value + 1);
  }

  useEffect(() => {

    const timer = window.setTimeout(() => {

      setDebouncedSearch(search.trim());
      setPage(1);

    }, 350);

    return () => window.clearTimeout(timer);

  }, [search]);

  useEffect(() => {

    let cancelled = false;

    async function load() {

      setLoading(true);
      setError("");

      try {

        const result = await getRecyclingCenters({
          search: debouncedSearch,
          status,
          page,
          limit: 9
        });

        if (cancelled) return;

        const pages = Math.max(
          1,
          result.pagination.totalPages
        );

        if (page > pages) {
          setPage(pages);
          return;
        }

        setRows(result.data);
        setTotal(result.pagination.total);
        setTotalPages(pages);

      } catch (error) {

        if (!cancelled) {

          setRows([]);

          setError(
            error instanceof Error
              ? error.message
              : "Unable to load recycling centers."
          );

        }

      } finally {

        if (!cancelled) setLoading(false);

      }

    }

    void load();

    return () => {
      cancelled = true;
    };

  }, [debouncedSearch, status, page, revision]);

  const activeOnPage = rows.filter(row => row.active).length;

  const closeModal = () => setModal(null);

  function saved() {

    if (modal?.kind === "create") setPage(1);

    setModal(null);
    reload();

  }

  return (

    <div className="mx-auto max-w-[1400px] space-y-6">

      {modal?.kind === "create" && (

        <RecyclingCenterForm
          onClose={closeModal}
          onSaved={saved}
        />

      )}

      {modal?.kind === "edit" && (

        <RecyclingCenterForm
          key={modal.center._id}
          center={modal.center}
          onClose={closeModal}
          onSaved={saved}
        />

      )}

      {modal?.kind === "performance" && (

        <CenterPerformanceDialog
          key={modal.center._id}
          center={modal.center}
          onClose={closeModal}
          onUpdated={saved}
        />

      )}

      <header className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[#123b2b] p-6 text-white sm:p-8">

        <div>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#c4ee91]">
            Recycling network
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Recycling Centers
          </h1>

          <p className="mt-2 max-w-xl text-sm text-green-100">
            Manage facilities, material recovery and operational availability.
          </p>

        </div>

        <button
          type="button"
          onClick={() => setModal({ kind: "create" })}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c4ee91] px-5 py-3 text-sm font-semibold text-[#123b2b]"
        >
          <Plus size={18}/>
          Add center
        </button>

      </header>

      <div className="grid grid-cols-2 gap-3 sm:gap-5">

        {[
          ["Matching facilities", total],
          ["Active on this page", activeOnPage]
        ].map(([label, value]) => (

          <div
            key={label}
            className="rounded-2xl border bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
          >

            <Factory size={22} className="text-green-700 dark:text-green-400"/>

            <p className="mt-3 text-3xl font-semibold">
              {loading || error ? "—" : value}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {label}
            </p>

          </div>

        ))}

      </div>

      <section className="space-y-5 rounded-3xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:p-6">

        <div className="flex flex-wrap gap-3">

          <div className="relative min-w-[180px] flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              aria-label="Search recycling centers"
              placeholder="Search center, city or address..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              className="w-full rounded-xl border bg-transparent py-3 pl-10 pr-3 text-sm outline-none focus:border-green-700 dark:border-slate-700"
            />

          </div>

          <select
            aria-label="Filter center status"
            value={status}
            onChange={event => {
              setStatus(event.target.value as typeof status);
              setPage(1);
            }}
            className="rounded-xl border bg-transparent px-3 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          >

            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>

          </select>

          <button
            type="button"
            aria-label="Refresh centers"
            disabled={loading}
            onClick={reload}
            className="rounded-xl border px-4 disabled:opacity-40"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>

        </div>

        {loading ? (

          <div aria-busy="true" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

            {Array.from({ length: 6 }, (_, index) => (

              <div
                key={index}
                className="h-56 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
              />

            ))}

          </div>

        ) : error ? (

          <div role="alert" className="py-12 text-center">

            <p className="text-sm text-red-700 dark:text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={reload}
              className="mt-4 rounded-xl border px-4 py-2 text-sm font-semibold"
            >
              Try again
            </button>

          </div>

        ) : rows.length === 0 ? (

          <div className="py-14 text-center">

            <Factory size={36} className="mx-auto text-slate-400"/>

            <h2 className="mt-4 font-semibold">
              No recycling centers found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Add a facility or change your filters.
            </p>

          </div>

        ) : (

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

            {rows.map(center => (

              <article
                key={center._id}
                className="flex min-w-0 flex-col rounded-2xl border p-4 transition-shadow hover:shadow-sm dark:border-slate-700"
              >

                <div className="flex items-start gap-3">

                  <div className="rounded-xl bg-green-100 p-3 text-green-900">
                    <Factory size={22}/>
                  </div>

                  <div className="min-w-0 flex-1">

                    <h2 className="break-words font-semibold">
                      {center.name}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {center.city}
                    </p>

                  </div>

                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    center.active
                      ? "bg-green-100 text-green-800"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    {center.active ? "Active" : "Inactive"}
                  </span>

                </div>

                <div className="my-5 flex-1 space-y-3 text-sm text-slate-600 dark:text-slate-300">

                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="mt-0.5 shrink-0"/>
                    <span className="break-words">{center.address}</span>
                  </div>

                  {center.contact && (

                    <div className="flex items-center gap-2">
                      <Phone size={16} className="shrink-0"/>
                      <span className="break-all">{center.contact}</span>
                    </div>

                  )}

                  {center.description && (

                    <p className="line-clamp-3 break-words text-xs leading-relaxed text-slate-500">
                      {center.description}
                    </p>

                  )}

                </div>

                <div className="flex gap-2 border-t pt-4 dark:border-slate-700">

                  <button
                    type="button"
                    onClick={() => setModal({
                      kind: "performance",
                      center
                    })}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#123b2b] px-3 py-3 text-xs font-semibold text-white"
                  >
                    <BarChart3 size={16}/>
                    Performance
                  </button>

                  <button
                    type="button"
                    aria-label={`Edit ${center.name}`}
                    onClick={() => setModal({
                      kind: "edit",
                      center
                    })}
                    className="rounded-xl border px-4 py-3"
                  >
                    <Pencil size={16}/>
                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-5 dark:border-slate-700">

          <p className="text-xs text-slate-500">
            {loading || error ? "—" : `${total} matching facilities`}
          </p>

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1 || loading || Boolean(error)}
              onClick={() => setPage(value => value - 1)}
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <ChevronLeft size={18}/>
            </button>

            <span className="text-xs">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={page >= totalPages || loading || Boolean(error)}
              onClick={() => setPage(value => value + 1)}
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <ChevronRight size={18}/>
            </button>

          </div>

        </footer>

      </section>

    </div>

  );

}
