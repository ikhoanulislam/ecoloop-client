"use client";

import { useEffect, useState } from "react";

import {
  MapPin, Plus, Search, Pencil, RefreshCw,
  ChevronLeft, ChevronRight, X, Loader2
} from "lucide-react";

import { toast } from "sonner";

import {
  getAdminAreas,
  createArea,
  updateArea,
  deactivateArea
} from "@/features/areas/area.api";

import type {
  ServiceArea,
  AreaInput,
  AreaQuery
} from "@/features/areas/area.types";

const emptyForm: AreaInput = {
  name: "",
  city: "",
  description: "",
  active: true
};

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#28724d]";

const buttonClass =
  "rounded-xl bg-[#123b2b] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50";

export default function AreaManager() {

  const [rows, setRows] = useState<ServiceArea[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] =
    useState<NonNullable<AreaQuery["status"]>>("all");

  const [sort, setSort] =
    useState<NonNullable<AreaQuery["sort"]>>("newest");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [revision, setRevision] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState("");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceArea | null>(null);
  const [form, setForm] = useState<AreaInput>(emptyForm);

  const busy = saving || Boolean(changing);

  function reload() {
    setRevision(value => value + 1);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {

    let cancelled = false;

    async function load() {

      setLoading(true);
      setError("");

      try {

        const result = await getAdminAreas({
          search: debouncedSearch,
          status,
          sort,
          page,
          limit: 8
        });

        if (cancelled) return;

        const pages = Math.max(
          1, result.pagination.totalPages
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
              : "Unable to load service areas."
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

  }, [debouncedSearch, status, sort, page, revision]);

  function startCreate() {
    setEditing(null);
    setForm({ ...emptyForm });
    setOpen(true);
  }

  function startEdit(area: ServiceArea) {
    setEditing(area);

    setForm({
      name: area.name,
      city: area.city,
      description: area.description,
      active: area.active
    });

    setOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeEditor() {
    if (saving) return;
    setOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {

    event.preventDefault();

    if (busy) return;

    const payload = {
      ...form,
      name: form.name.trim(),
      city: form.city.trim(),
      description: form.description.trim()
    };

    if (
      payload.name.length < 2 ||
      payload.city.length < 2 ||
      payload.description.length < 10
    ) {
      toast.error("Enter complete service area information.");
      return;
    }

    setSaving(true);

    try {

      if (editing) {
        await updateArea(editing._id, payload);
        toast.success("Service area updated.");
      } else {
        await createArea(payload);
        toast.success("Service area created.");
        setPage(1);
      }

      setOpen(false);
      setEditing(null);
      setForm({ ...emptyForm });
      reload();

    } catch (error) {

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save service area."
      );

    } finally {
      setSaving(false);
    }
  }

  async function toggle(area: ServiceArea) {

    if (busy) return;

    if (!window.confirm(
      `${area.active ? "Deactivate" : "Activate"} ${area.name}?`
    )) return;

    setChanging(area._id);

    try {

      if (area.active) {
        await deactivateArea(area._id);
      } else {
        await updateArea(area._id, { active: true });
      }

      toast.success(
        area.active ? "Area deactivated." : "Area activated."
      );

      reload();

    } catch (error) {

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to change area status."
      );

    } finally {
      setChanging("");
    }
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#28724d]">
            Coverage management
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#123b2b]">
            Service Areas
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage collection coverage and service availability.
          </p>
        </div>

        <button
          onClick={startCreate}
          disabled={busy}
          className={buttonClass + " inline-flex items-center gap-2"}
        >
          <Plus size={18}/>
          Add Area
        </button>
      </header>

      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">

        <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#e4efdf] text-[#123b2b]">
          <MapPin size={24}/>
        </span>

        <div>
          <p className="text-sm text-slate-500">
            Matching service areas
          </p>

          <p className="text-2xl font-semibold text-[#123b2b]">
            {loading || error ? "—" : total}
          </p>
        </div>

      </div>

      {open && (

        <section className="rounded-2xl border border-slate-200 bg-white p-6">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-xl font-semibold text-[#123b2b]">
              {editing ? "Edit service area" : "Create service area"}
            </h2>

            <button
              onClick={closeEditor}
              disabled={saving}
              aria-label="Close editor"
            >
              <X size={20}/>
            </button>

          </div>

          <form onSubmit={save} className="space-y-5">

            <fieldset disabled={saving} className="grid gap-5 md:grid-cols-2">

              <label className="space-y-2 text-sm font-medium">
                <span>Area name</span>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className={fieldClass}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                <span>City or district</span>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.city}
                  onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                  className={fieldClass}
                />
              </label>

              <label className="space-y-2 text-sm font-medium md:col-span-2">
                <span>Coverage description</span>
                <textarea
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={4}
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className={fieldClass}
                />
              </label>

              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={e => setForm(p => ({ ...p, active: e.target.checked }))}
                  className="h-4 w-4 accent-[#123b2b]"
                />
                Available for customer pickups
              </label>

            </fieldset>

            <div className="flex justify-end gap-3">

              <button
                type="button"
                disabled={saving}
                onClick={closeEditor}
                className="rounded-xl border px-5 py-3 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={busy}
                className={buttonClass + " inline-flex items-center gap-2"}
              >
                {saving && <Loader2 size={16} className="animate-spin"/>}
                {saving ? "Saving..." : "Save area"}
              </button>

            </div>

          </form>

        </section>

      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        <div className="flex flex-wrap gap-3 border-b p-5">

          <div className="relative min-w-[180px] flex-1">
            <Search size={18} className="absolute left-4 top-3.5 text-slate-400"/>
            <input
              aria-label="Search service areas"
              placeholder="Search area or city..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={fieldClass + " pl-11"}
            />
          </div>

          <select
            aria-label="Filter status"
            value={status}
            onChange={e => {
              setStatus(e.target.value as typeof status);
              setPage(1);
            }}
            className="rounded-xl border px-4 py-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            aria-label="Sort service areas"
            value={sort}
            onChange={e => {
              setSort(e.target.value as typeof sort);
              setPage(1);
            }}
            className="rounded-xl border px-4 py-3 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="name">Name A-Z</option>
            <option value="city">City A-Z</option>
          </select>

          <button
            onClick={reload}
            disabled={loading || busy}
            aria-label="Refresh service areas"
            className="rounded-xl border px-4 py-3 disabled:opacity-40"
          >
            <RefreshCw size={18}/>
          </button>

        </div>

        {loading ? (

          <div aria-busy="true" className="space-y-4 p-6">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100"/>
            ))}
          </div>

        ) : error ? (

          <div role="alert" className="p-10 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={reload}
              className="mt-4 text-sm font-semibold text-[#28724d]"
            >
              Try again
            </button>
          </div>

        ) : rows.length === 0 ? (

          <div className="p-12 text-center">
            <MapPin size={36} className="mx-auto text-slate-300"/>
            <h3 className="mt-4 font-semibold">No service areas found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Add an area or change your filters.
            </p>
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[750px] text-left text-sm">

              <thead className="bg-[#f8faf7] text-xs text-slate-500">
                <tr>
                  <th className="px-6 py-4">Service Area</th>
                  <th className="px-6 py-4">City</th>
                  <th className="px-6 py-4">Coverage</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {rows.map(area => (

                  <tr key={area._id}>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e4efdf] text-[#123b2b]">
                          <MapPin size={18}/>
                        </span>
                        <span className="font-semibold text-[#123b2b]">
                          {area.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-5">{area.city}</td>

                    <td className="max-w-xs break-words px-6 py-5 text-slate-500">
                      {area.description}
                    </td>

                    <td className="px-6 py-5">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        area.active
                          ? "bg-[#e4efdf] text-[#28724d]"
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        {area.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex gap-3">

                        <button
                          disabled={busy}
                          aria-label={`Edit ${area.name}`}
                          onClick={() => startEdit(area)}
                          className="rounded-lg border p-2 disabled:opacity-40"
                        >
                          <Pencil size={16}/>
                        </button>

                        <button
                          disabled={busy}
                          onClick={() => toggle(area)}
                          className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40"
                        >
                          {changing === area._id
                            ? "Updating..."
                            : area.active
                              ? "Deactivate"
                              : "Activate"}
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t p-5">

          <p className="text-xs text-slate-500">
            {loading || error ? "—" : `${total} matching areas`}
          </p>

          <div className="flex items-center gap-3">

            <button
              aria-label="Previous page"
              disabled={page <= 1 || loading || Boolean(error)}
              onClick={() => setPage(p => p - 1)}
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <ChevronLeft size={18}/>
            </button>

            <span className="text-xs">
              Page {page} of {totalPages}
            </span>

            <button
              aria-label="Next page"
              disabled={page >= totalPages || loading || Boolean(error)}
              onClick={() => setPage(p => p + 1)}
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
