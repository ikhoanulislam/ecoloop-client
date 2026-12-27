"use client";

import { useEffect, useState } from "react";

import {
  Users,
  UserPlus,
  Search,
  Pencil,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  ShieldCheck
} from "lucide-react";

import { toast } from "sonner";

import {
  getOperators,
  createOperator,
  updateOperator,
  updateOperatorStatus
} from "@/features/operators/operator.api";

import type {
  Operator,
  OperatorQuery
} from "@/features/operators/operator.types";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  password: ""
};

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#28724d]";

export default function OperatorManager() {

  const [rows, setRows] = useState<Operator[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] =
    useState<NonNullable<OperatorQuery["status"]>>("all");

  const [sort, setSort] =
    useState<NonNullable<OperatorQuery["sort"]>>("newest");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [revision, setRevision] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState("");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Operator | null>(null);
  const [form, setForm] = useState(emptyForm);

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
        const result = await getOperators({
          search: debouncedSearch,
          status,
          sort,
          page,
          limit: 8
        });

        if (cancelled) return;

        const pages = Math.max(1, result.pagination.totalPages);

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
              : "Unable to load operators."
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

  function startEdit(operator: Operator) {
    setEditing(operator);

    setForm({
      name: operator.name,
      email: operator.email,
      phone: operator.phone ?? "",
      password: ""
    });

    setOpen(true);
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

    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim().toLowerCase();

    if (name.length < 2 || name.length > 100) {
      toast.error("Enter a valid full name.");
      return;
    }

    if (
      !/^\+?[0-9 ()-]+$/.test(phone) ||
      phone.length > 20 ||
      phone.replace(/\D/g, "").length < 7
    ) {
      toast.error("Enter a valid phone number.");
      return;
    }

    if (!editing && form.password.length < 12) {
      toast.error("Password must contain at least 12 characters.");
      return;
    }

    setSaving(true);

    try {

      if (editing) {
        await updateOperator(editing._id, { name, phone });
        toast.success("Operator updated successfully.");
      } else {
        await createOperator({
          name,
          email,
          phone,
          password: form.password
        });

        toast.success("Operator account created.");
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
          : "Unable to save operator."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggle(operator: Operator) {

    if (busy) return;

    const active = operator.active === false;

    if (!window.confirm(
      `${active ? "Activate" : "Deactivate"} ${operator.name}?`
    )) return;

    setChanging(operator._id);

    try {
      await updateOperatorStatus(operator._id, active);

      toast.success(
        active ? "Operator activated." : "Operator deactivated."
      );

      reload();

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update account status."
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
            Workforce management
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#123b2b]">
            Operator Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage collection operators and account access.
          </p>
        </div>

        <button
          onClick={startCreate}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-[#123b2b] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          <UserPlus size={18}/>
          Add Operator
        </button>

      </header>

      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">

        <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#e4efdf] text-[#123b2b]">
          <Users size={24}/>
        </span>

        <div>
          <p className="text-sm text-slate-500">
            Matching operators
          </p>

          <p className="mt-1 text-2xl font-semibold text-[#123b2b]">
            {loading || error ? "—" : total}
          </p>
        </div>

      </div>

      {open && (

        <section className="rounded-2xl border border-slate-200 bg-white p-6">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-xl font-semibold text-[#123b2b]">
              {editing ? "Edit operator" : "Create operator account"}
            </h2>

            <button
              onClick={closeEditor}
              disabled={saving}
              aria-label="Close editor"
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <X size={20}/>
            </button>

          </div>

          <form onSubmit={save} className="space-y-5">

            <fieldset
              disabled={saving}
              className="grid gap-5 md:grid-cols-2"
            >

              <label className="space-y-2 text-sm font-medium">
                <span>Full name</span>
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
                <span>Email address</span>
                <input
                  required
                  type="email"
                  disabled={Boolean(editing)}
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  className={fieldClass + " disabled:bg-slate-100"}
                />
              </label>

              <label className="space-y-2 text-sm font-medium">
                <span>Phone number</span>
                <input
                  required
                  type="tel"
                  maxLength={20}
                  placeholder="+8801XXXXXXXXX"
                  value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  className={fieldClass}
                />
              </label>

              {!editing && (
                <label className="space-y-2 text-sm font-medium">
                  <span>Temporary password</span>
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    className={fieldClass}
                  />
                </label>
              )}

            </fieldset>

            <div className="flex gap-3 rounded-xl bg-[#f1f3ed] p-4 text-xs leading-6 text-[#123b2b]">
              <ShieldCheck size={20} className="shrink-0"/>
              {editing
                ? "Email and account role are protected identity fields."
                : "This account will receive operator access only. Share the temporary password securely."}
            </div>

            <div className="flex flex-wrap justify-end gap-3">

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
                className="inline-flex items-center gap-2 rounded-xl bg-[#123b2b] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving && <Loader2 size={16} className="animate-spin"/>}
                {saving ? "Saving..." : editing ? "Save changes" : "Create account"}
              </button>

            </div>

          </form>

        </section>

      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-5">

          <div className="relative min-w-[180px] flex-1">
            <Search size={18} className="absolute left-4 top-3.5 text-slate-400"/>
            <input
              aria-label="Search operators"
              placeholder="Search name, email or phone..."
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
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            aria-label="Sort operators"
            value={sort}
            onChange={e => {
              setSort(e.target.value as typeof sort);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A-Z</option>
          </select>

          <button
            aria-label="Refresh operators"
            onClick={reload}
            disabled={loading || busy}
            className="rounded-xl border border-slate-200 px-4 disabled:opacity-40"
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

          <div role="alert" className="p-12 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <button onClick={reload} className="mt-4 text-sm font-semibold text-[#28724d]">
              Try again
            </button>
          </div>

        ) : rows.length === 0 ? (

          <div className="p-12 text-center">
            <Users size={36} className="mx-auto text-slate-300"/>
            <h3 className="mt-4 font-semibold">No operators found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Add an operator or change your filters.
            </p>
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[720px] text-left text-sm">

              <thead className="bg-[#f8faf7] text-xs text-slate-500">
                <tr>
                  <th className="px-6 py-4">Operator</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {rows.map(operator => (

                  <tr key={operator._id}>

                    <td className="px-6 py-5">

                      <div className="flex items-center gap-3">

                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e4efdf] font-semibold text-[#123b2b]">
                          {operator.name.slice(0, 2).toUpperCase()}
                        </span>

                        <div>
                          <p className="font-semibold text-[#123b2b]">
                            {operator.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {operator.email}
                          </p>
                        </div>

                      </div>

                    </td>

                    <td className="px-6 py-5">
                      {operator.phone || "Not provided"}
                    </td>

                    <td className="px-6 py-5">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        operator.active !== false
                          ? "bg-[#e4efdf] text-[#28724d]"
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        {operator.active !== false ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-5">

                      <div className="flex items-center gap-3">

                        <button
                          aria-label={`Edit ${operator.name}`}
                          disabled={busy}
                          onClick={() => startEdit(operator)}
                          className="rounded-lg border p-2 disabled:opacity-40"
                        >
                          <Pencil size={16}/>
                        </button>

                        <button
                          disabled={busy}
                          onClick={() => toggle(operator)}
                          className="rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-40"
                        >
                          {changing === operator._id
                            ? "Updating..."
                            : operator.active === false
                              ? "Activate"
                              : "Deactivate"}
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-5">

          <p className="text-xs text-slate-500">
            {loading || error ? "—" : `${total} matching operators`}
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
