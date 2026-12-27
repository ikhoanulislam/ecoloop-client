"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight, X, PackageSearch, CheckCircle2 } from "lucide-react";

import { usePublicCategories } from "@/features/categories/use-public-categories";
import type { Category } from "@/features/categories/category.types";
import CategoryFeedback from "@/components/categories/category-feedback";

export default function CategoryDirectory() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Category | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const {
    categories: records,
    loading,
    error,
    reload
  } = usePublicCategories();

  const categories = records.filter(category => {
    const searchable = [
      category.name,
      category.description,
      ...category.examples
    ].join(" ").toLowerCase();

    return category.active &&
      searchable.includes(search.trim().toLowerCase());
  });

  useEffect(() => {
    const dialog = dialogRef.current;

    if (selected && dialog && !dialog.open) {
      dialog.showModal();
    } else if (!selected && dialog?.open) {
      dialog.close();
    }
  }, [selected]);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
        <div>
          <h2 className="text-2xl font-bold">Available Categories</h2>
          <p className="mt-2 text-sm text-slate-600">
            {loading ? "Loading categories..." : error ? "Categories unavailable" : `${categories.length} categories available`}
          </p>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            aria-label="Search waste categories"
            placeholder="Search waste categories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 outline-none focus:border-green-700"
          />
        </div>
      </div>

      {loading || error || records.length === 0 ? (
        <CategoryFeedback
          loading={loading}
          error={error}
          empty={records.length === 0}
          reload={reload}
        />
      ) : categories.length === 0 ? (
        <div className="rounded-3xl border border-dashed py-20 text-center">
          <PackageSearch size={48} className="mx-auto text-slate-400" />
          <h3 className="mt-5 text-xl font-bold">No categories found</h3>
          <p className="mt-2 text-slate-600">
            Try searching with a different keyword.
          </p>
          <button
            onClick={() => setSearch("")}
            className="mt-5 font-semibold text-green-800"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(category => (
            <article
              id={category._id}
              key={category._id}
              className="group flex scroll-mt-28 flex-col overflow-hidden rounded-3xl border border-green-900/10 bg-white transition hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-green-50">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold">{category.name}</h3>

                <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                  {category.description}
                </p>

                <div className="my-5 border-y border-slate-100 py-4">
                  <p className="text-xs text-slate-500">Collection fee</p>
                  <p className="mt-1 text-2xl font-bold text-green-800">
                    BDT {category.pricePerKg}
                    <span className="text-sm font-normal text-slate-500">
                      /kg
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(category)}
                  className="flex w-full items-center justify-between rounded-xl border border-green-800 px-4 py-3 font-semibold text-green-800 transition hover:bg-green-50"
                >
                  View Details <ArrowRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setSelected(null)}
        aria-labelledby="category-dialog-title"
        className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl bg-white p-0 text-[#14291c] shadow-2xl backdrop:bg-black/60"
      >
        {selected && (
          <>
            <div className="relative aspect-video bg-green-50">
              <Image
                src={selected.image}
                alt={selected.name}
                fill
                sizes="576px"
                className="object-cover"
              />

              <button
                type="button"
                aria-label="Close category details"
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 rounded-full bg-white p-3 shadow"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-7">
              <h2 id="category-dialog-title" className="text-3xl font-bold">
                {selected.name}
              </h2>

              <p className="mt-3 leading-7 text-slate-600">
                {selected.description}
              </p>

              <h3 className="mt-6 font-bold">Accepted Materials</h3>

              <div className="mt-4 space-y-3">
                {selected.examples.map(example => (
                  <div key={example} className="flex items-center gap-3">
                    <CheckCircle2 size={18} className="text-green-700" />
                    {example}
                  </div>
                ))}
              </div>

              <div className="my-6 rounded-2xl bg-green-50 p-5">
                <p className="text-sm text-slate-600">Collection fee per kg</p>
                <p className="mt-1 text-3xl font-bold text-green-800">
                  BDT {selected.pricePerKg}
                </p>
              </div>

              <Link
                href={`/dashboard/request-pickup?category=${selected._id}`}
                className="flex items-center justify-center gap-3 rounded-xl bg-[#14532d] px-5 py-4 font-semibold text-white"
              >
                Request Waste Pickup <ArrowRight size={18} />
              </Link>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}

