"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import type { FormEvent } from "react";
import Image from "next/image";

import {
  Plus,
  Search,
  Pencil,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  X,
  Loader2,
  Layers,
  AlertCircle
} from "lucide-react";

import { toast } from "sonner";

import CategoryStatusDialog from "./category-status-dialog";

import {
  getAdminCategories,
  createCategory,
  updateCategory,

  uploadCategoryImage
} from "../../features/categories/category.api";

import type {
  Category,
  CategoryInput,
  CategoryPagination,
  CategoryQuery
} from "../../features/categories/category.types";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  examples: "",
  pricePerKg: "",
  image: "",
  active: true
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100";

const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532d] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#123b2b] disabled:opacity-50";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function message(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong.";
}

export default function CategoryManager() {

  const [rows, setRows] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] =
    useState<CategoryQuery["status"]>("all");
  const [sort, setSort] =
    useState<CategoryQuery["sort"]>("newest");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] =
    useState<CategoryPagination>({
      page: 1,
      limit: 8,
      total: 0,
      totalPages: 0
    });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [changing, setChanging] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [confirmation, setConfirmation] =
    useState<Category | null>(null);

  const [confirmationError, setConfirmationError] =
    useState("");

  const mutationLock = useRef(false);

  const requestId = useRef(0);
  const editorRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {

    const current = ++requestId.current;

    setLoading(true);
    setError("");

    try {

      const result = await getAdminCategories({
        search: debouncedSearch,
        status,
        sort,
        page,
        limit: 8
      });

      if (current !== requestId.current) return;

      if (page > Math.max(1, result.pagination.totalPages)) {
        setPage(Math.max(1, result.pagination.totalPages));
        return;
      }

      setRows(result.data);
      setPagination(result.pagination);

    } catch (error) {

      if (current !== requestId.current) return;

      setError(message(error));

    } finally {

      if (current === requestId.current) {
        setLoading(false);
      }
    }

  }, [debouncedSearch, status, sort, page]);

  useEffect(() => {
    void load();

    return () => {
      requestId.current++;
    };
  }, [load]);

  useEffect(() => {
    if (open) {
      editorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }, [open]);

  function openEditor(category?: Category) {

    setEditing(category ?? null);

    setForm(category ? {
      name: category.name,
      slug: category.slug,
      description: category.description,
      examples: category.examples.join(", "),
      pricePerKg: String(category.pricePerKg),
      image: category.image,
      active: category.active
    } : { ...emptyForm });

    setOpen(true);
  }

  async function handleUpload(file?: File) {

    if (!file) return;

    setUploading(true);

    try {

      const uploaded = await uploadCategoryImage(file);

      setForm(previous => ({
        ...previous,
        image: uploaded.url
      }));

      toast.success("Image uploaded successfully");

    } catch (error) {

      toast.error(message(error));

    } finally {

      setUploading(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {

    event.preventDefault();

    if (saving || uploading) return;

    const price = Number(form.pricePerKg);

    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      form.description.trim().length < 10 ||
      !form.pricePerKg.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 100000 ||
      !form.image
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    const payload: CategoryInput = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      examples: form.examples
        .split(",")
        .map(value => value.trim())
        .filter(Boolean),
      pricePerKg: price,
      image: form.image,
      active: form.active
    };

    setSaving(true);

    try {

      if (editing) {

        await updateCategory(editing._id, payload);

        toast.success("Category updated successfully");

      } else {

        await createCategory(payload);

        toast.success("Category created successfully");
      }

      setOpen(false);
      setEditing(null);

      await load();

    } catch (error) {

      toast.error(message(error));

    } finally {

      setSaving(false);
    }
  }

  function toggleActive(category: Category) {

    if (mutationLock.current || saving || uploading) return;

    setConfirmationError("");

    setConfirmation(category);

  }

  async function confirmStatusChange() {

    if (!confirmation || mutationLock.current) return;

    const category = confirmation;

    mutationLock.current = true;

    setChanging(category._id);

    setConfirmationError("");

    try {

      await updateCategory(category._id, {

        active: !category.active

      });

      toast.success(

        category.active

          ? "Category deactivated successfully"

          : "Category activated successfully"

      );

      setConfirmation(null);

      await load();

    } catch (error) {

      setConfirmationError(message(error));

    } finally {

      mutationLock.current = false;

      setChanging(null);

    }

  }


  return (
    <div className="space-y-6 text-slate-900 dark:text-slate-100">

      {confirmation && (

        <CategoryStatusDialog

          category={confirmation}

          busy={changing !== null}

          error={confirmationError}

          onCancel={() => {

            if (!mutationLock.current) {

              setConfirmation(null);

              setConfirmationError("");

            }

          }}

          onConfirm={() => void confirmStatusChange()}

        />

      )}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-green-800">
            Resource management
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Waste Categories
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage recyclable materials, images and collection rates.
          </p>
        </div>

        <button
          onClick={() => openEditor()}
          disabled={saving || uploading}
          className={buttonClass}
        >
          <Plus size={18} />
          Add Category
        </button>
      </header>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">

        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-800">
            <Layers size={22} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Matching categories
            </p>

            <p className="text-2xl font-bold">
              {loading ? "..." : pagination.total}
            </p>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_170px_170px_auto]">

          <div className="relative">
            <Search
              size={17}
              className="absolute left-4 top-3.5 text-slate-400"
            />

            <input
              aria-label="Search categories"
              placeholder="Search categories..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={`${inputClass} pl-11`}
            />
          </div>

          <select
            aria-label="Filter status"
            value={status}
            onChange={e => {
              setStatus(e.target.value as CategoryQuery["status"]);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            aria-label="Sort categories"
            value={sort}
            onChange={e => {
              setSort(e.target.value as CategoryQuery["sort"]);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="newest">Newest first</option>
            <option value="name">Name A-Z</option>
            <option value="price-low">Price: Low to high</option>
            <option value="price-high">Price: High to low</option>
          </select>

          <button
            aria-label="Refresh categories"
            onClick={() => void load()}
            disabled={loading}
            className="rounded-xl border p-3 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>

        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">

        {loading ? (

          <div className="space-y-4 p-6" aria-busy="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>

        ) : error ? (

          <div role="alert" className="p-12 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-600" />
            <p className="font-semibold">{error}</p>

            <button
              onClick={() => void load()}
              className="mt-4 text-sm font-bold text-green-800"
            >
              Try again
            </button>
          </div>

        ) : rows.length === 0 ? (

          <div className="p-16 text-center">
            <Layers className="mx-auto mb-3 text-slate-400" />
            <p className="font-semibold">No categories found</p>
            <p className="mt-2 text-sm text-slate-500">
              Add a category or change your search filters.
            </p>
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[700px] text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-4">Category</th>
                  <th className="p-4">Rate / kg</th>
                  <th className="p-4">Examples</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>

                {rows.map(category => (

                  <tr
                    key={category._id}
                    className="border-t transition hover:bg-slate-50"
                  >

                    <td className="p-4">
                      <div className="flex items-center gap-3">

                        <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>

                        <div>
                          <p className="font-semibold">
                            {category.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {category.slug}
                          </p>
                        </div>

                      </div>
                    </td>

                    <td className="p-4 font-semibold">
                      BDT {category.pricePerKg.toFixed(2)}
                    </td>

                    <td className="max-w-52 p-4 text-slate-500">
                      {category.examples.join(", ")}
                    </td>

                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        category.active
                          ? "bg-green-50 text-green-800"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {category.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">

                        <button
                          aria-label={`Edit ${category.name}`}
                          disabled={saving || uploading}
                          onClick={() => openEditor(category)}
                          className="rounded-lg border p-2 disabled:opacity-40"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          disabled={changing !== null || saving || uploading}
                          onClick={() => void toggleActive(category)}
                          className="text-xs font-semibold text-green-800 disabled:opacity-40"
                        >
                          {changing === category._id
                            ? "Updating..."
                            : category.active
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

        {!error && (
          <footer className="flex flex-wrap items-center justify-between gap-4 border-t p-5">

            <p className="text-sm text-slate-500">
              {pagination.total} matching categories
            </p>

            <div className="flex items-center gap-3">

              <button
                aria-label="Previous page"
                disabled={page <= 1 || loading}
                onClick={() => setPage(value => value - 1)}
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm">
                {page} / {Math.max(1, pagination.totalPages)}
              </span>

              <button
                aria-label="Next page"
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage(value => value + 1)}
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>

            </div>
          </footer>
        )}

      </section>

      {open && (

        <section
          ref={editorRef}
          aria-labelledby="category-editor-title"
          className="scroll-mt-24 rounded-2xl border bg-white p-6 shadow-sm"
        >

          <div className="mb-6 flex items-center justify-between">

            <h2 id="category-editor-title" className="text-xl font-bold">
              {editing ? "Edit category" : "Create category"}
            </h2>

            <button
              aria-label="Close editor"
              disabled={saving || uploading}
              onClick={() => setOpen(false)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <X size={18} />
            </button>

          </div>

          <form
            onSubmit={save}
            className="grid gap-5 md:grid-cols-2"
          >

            <label className="space-y-2 text-sm font-semibold">
              Category name
              <input
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={e => setForm(previous => ({
                  ...previous,
                  name: e.target.value,
                  slug: editing
                    ? previous.slug
                    : slugify(e.target.value)
                }))}
                className={inputClass}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold">
              Slug
              <input
                required
                minLength={2}
                maxLength={100}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                value={form.slug}
                onChange={e => setForm(previous => ({
                  ...previous,
                  slug: e.target.value
                }))}
                className={inputClass}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold md:col-span-2">
              Description
              <textarea
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                value={form.description}
                onChange={e => setForm(previous => ({
                  ...previous,
                  description: e.target.value
                }))}
                className={inputClass}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold">
              Price per kg (BDT)
              <input
                required
                type="number"
                min="0"
                max="100000"
                step="0.01"
                value={form.pricePerKg}
                onChange={e => setForm(previous => ({
                  ...previous,
                  pricePerKg: e.target.value
                }))}
                className={inputClass}
              />
            </label>

            <label className="space-y-2 text-sm font-semibold">
              Examples (comma separated)
              <input
                value={form.examples}
                placeholder="Bottles, Containers, Packaging"
                onChange={e => setForm(previous => ({
                  ...previous,
                  examples: e.target.value
                }))}
                className={inputClass}
              />
            </label>

            <div className="md:col-span-2">

              <p className="mb-3 text-sm font-semibold">
                Category image
              </p>

              <div className="flex flex-col gap-4 rounded-2xl border border-dashed p-5 sm:flex-row sm:items-center">

                {form.image && (
                  <div className="relative h-32 w-full overflow-hidden rounded-xl bg-slate-100 sm:w-44">
                    <Image
                      src={form.image}
                      alt="Category preview"
                      fill
                      sizes="176px"
                      className="object-cover"
                    />
                  </div>
                )}

                <label className="flex flex-1 cursor-pointer flex-col items-center gap-2 rounded-xl bg-slate-50 p-5 text-center">

                  {uploading
                    ? <Loader2 className="animate-spin text-green-800" />
                    : <UploadCloud className="text-green-800" />
                  }

                  <span className="text-sm font-semibold">
                    {uploading ? "Uploading..." : "Choose category image"}
                  </span>

                  <span className="text-xs text-slate-500">
                    JPG, PNG or WebP. Maximum 3 MB.
                  </span>

                  <input
                    type="file"
                    aria-label="Upload category image"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading || saving}
                    className="sr-only"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      void handleUpload(file);
                    }}
                  />

                </label>
              </div>
            </div>

            <label className="flex items-center gap-3 text-sm font-semibold md:col-span-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={e => setForm(previous => ({
                  ...previous,
                  active: e.target.checked
                }))}
                className="h-4 w-4 accent-green-800"
              />
              Active and visible to customers
            </label>

            <div className="flex flex-wrap justify-end gap-3 md:col-span-2">

              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => setOpen(false)}
                className="rounded-xl border px-5 py-3 text-sm disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                disabled={saving || uploading || !form.image}
                className={buttonClass}
              >
                {saving && <Loader2 size={16} className="animate-spin" />}

                {saving
                  ? "Saving..."
                  : editing
                    ? "Save changes"
                    : "Create category"}
              </button>

            </div>

          </form>
        </section>
      )}

    </div>
  );
}
