"use client";

import { useState } from "react";
import {
  Plus, Search, Pencil, X,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { toast } from "sonner";

export type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "email" | "textarea" | "select";
  required?: boolean;
  options?: { label: string; value: string }[];
};

export type ManagementRow = {
  id: string;
  active: boolean;
  [key: string]: unknown;
};

type Props = {
  title: string;
  description: string;
  singular: string;
  initialRows: ManagementRow[];
  fields: Field[];
  columns: { key: string; label: string }[];
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700";

export default function ManagementTable({
  title,
  description,
  singular,
  initialRows,
  fields,
  columns
}: Props) {
  const preview =
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_DASHBOARD_PREVIEW === "true";

  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("asc");
  const [page, setPage] = useState(1);

  const [editing, setEditing] =
    useState<ManagementRow | null>(null);

  const [form, setForm] =
    useState<Record<string, string>>({});

  const [open, setOpen] = useState(false);

  const filtered = rows
    .filter(row =>
      Object.values(row).join(" ").toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (
        filter === "all" ||
        row.active === (filter === "active")
      )
    )
    .sort((a, b) => {
      const result = String(a.name ?? "")
        .localeCompare(String(b.name ?? ""));

      return sort === "asc" ? result : -result;
    });

  const pageSize = 8;
  const totalPages = Math.max(
    1, Math.ceil(filtered.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function openEditor(row?: ManagementRow) {
    if (!preview) {
      toast.info("Live management API is not connected.");
      return;
    }

    setEditing(row ?? null);

    setForm(Object.fromEntries(
      fields.map(field => [
        field.key,
        Array.isArray(row?.[field.key])
          ? (row?.[field.key] as string[]).join(", ")
          : String(row?.[field.key] ?? "")
      ])
    ));

    setOpen(true);
  }

  function save() {
    if (!preview) return;

    const data: Record<string, unknown> = {};

    for (const field of fields) {
      const value = (form[field.key] ?? "").trim();

      if (field.required && !value) {
        toast.error(`${field.label} is required.`);
        return;
      }

      if (field.type === "number") {
        if (!value || !Number.isFinite(Number(value)) ||
          Number(value) < 0) {
          toast.error(`Invalid ${field.label}.`);
          return;
        }

        data[field.key] = Number(value);
      } else if (field.key === "examples") {
        data[field.key] = value.split(",")
          .map(v => v.trim()).filter(Boolean);
      } else {
        data[field.key] = value;
      }
    }

    if (editing) {
      setRows(previous => previous.map(row =>
        row.id === editing.id
          ? { ...row, ...data }
          : row
      ));
    } else {
      setRows(previous => [
        ...previous,
        {
          ...data,
          id: crypto.randomUUID(),
          active: true,
        },
      ]);
    }

    setOpen(false);
    toast.success("Preview changes saved locally.");
  }

  function toggleActive(row: ManagementRow) {
    if (!preview) return;

    if (!window.confirm(
      `${row.active ? "Deactivate" : "Activate"} ${String(row.name)}?`
    )) return;

    setRows(previous => previous.map(item =>
      item.id === row.id
        ? { ...item, active: !item.active }
        : item
    ));

    toast.success("Preview status updated.");
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">{title}</h2>
          <p className="mt-2 text-sm text-slate-500">
            {description}
          </p>
        </div>

        <button
          onClick={() => openEditor()}
          className="flex items-center gap-2 rounded-xl bg-[#14532d] px-5 py-3 font-semibold text-white"
        >
          <Plus size={18} /> Add {singular}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total", rows.length],
          ["Active", rows.filter(r => r.active).length],
          ["Inactive", rows.filter(r => !r.active).length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-white p-6">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-3 text-3xl font-bold text-green-900">
              {preview ? value : "--"}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border bg-white p-5">

        <div className="mb-6 flex flex-wrap gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              aria-label="Search records"
              placeholder="Search records..."
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className={`${inputClass} pl-11`}
            />
          </div>

          <select
            aria-label="Filter records"
            value={filter}
            onChange={e => {
              setFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border px-4 py-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            aria-label="Sort records"
            value={sort}
            onChange={e => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border px-4 py-3 text-sm"
          >
            <option value="asc">Name A-Z</option>
            <option value="desc">Name Z-A</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {columns.map(column => (
                  <th key={column.key} className="p-4">
                    {column.label}
                  </th>
                ))}
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {visible.map(row => (
                <tr key={row.id}>
                  {columns.map(column => (
                    <td key={column.key} className="p-4">
                      {String(row[column.key] ?? "--")}
                    </td>
                  ))}

                  <td className="p-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      row.active
                        ? "bg-green-100 text-green-800"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      {row.active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <button
                        aria-label={`Edit ${String(row.name)}`}
                        onClick={() => openEditor(row)}
                        className="rounded-lg border p-2"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => toggleActive(row)}
                        className="text-xs font-semibold text-green-800"
                      >
                        {row.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!visible.length && (
          <div className="py-16 text-center text-sm text-slate-500">
            No records available.
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t pt-5">
          <p className="text-sm text-slate-500">
            {filtered.length} matching records
          </p>

          <div className="flex items-center gap-3">
            <button
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm">
              {currentPage} / {totalPages}
            </span>

            <button
              aria-label="Next page"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {open && (
        <section
          aria-labelledby="editor-title"
          className="rounded-2xl border bg-white p-6"
        >
          <div className="mb-6 flex items-center justify-between">
            <h3 id="editor-title" className="text-xl font-bold">
              {editing ? "Edit" : "Add"} {singular}
            </h3>

            <button
              aria-label="Close editor"
              onClick={() => setOpen(false)}
              className="rounded-lg border p-2"
            >
              <X size={18} />
            </button>
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              save();
            }}
            className="grid gap-5 md:grid-cols-2"
          >
            {fields.map(field => (
              <div
                key={field.key}
                className={field.type === "textarea"
                  ? "md:col-span-2" : ""}
              >
                <label
                  htmlFor={`field-${field.key}`}
                  className="mb-2 block text-sm font-semibold"
                >
                  {field.label}
                </label>

                {field.type === "textarea" ? (
                  <textarea
                    id={`field-${field.key}`}
                    required={field.required}
                    rows={4}
                    value={form[field.key] ?? ""}
                    onChange={e => setForm(previous => ({
                      ...previous,
                      [field.key]: e.target.value,
                    }))}
                    className={inputClass}
                  />
                ) : field.type === "select" ? (
                  <select
                    id={`field-${field.key}`}
                    required={field.required}
                    value={form[field.key] ?? ""}
                    onChange={e => setForm(previous => ({
                      ...previous,
                      [field.key]: e.target.value,
                    }))}
                    className={inputClass}
                  >
                    <option value="">Select an option</option>
                    {field.options?.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`field-${field.key}`}
                    type={field.type ?? "text"}
                    required={field.required}
                    min={field.type === "number" ? 0 : undefined}
                    step={field.type === "number" ? "0.01" : undefined}
                    value={form[field.key] ?? ""}
                    onChange={e => setForm(previous => ({
                      ...previous,
                      [field.key]: e.target.value,
                    }))}
                    className={inputClass}
                  />
                )}
              </div>
            ))}

            <div className="flex justify-end gap-3 md:col-span-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border px-5 py-3"
              >
                Cancel
              </button>

              <button className="rounded-xl bg-[#14532d] px-5 py-3 font-semibold text-white">
                Save {singular}
              </button>
            </div>
          </form>
        </section>
      )}

      <p className="text-xs text-slate-500">
        Development preview only. Changes are not persisted.
      </p>
    </div>
  );
}
