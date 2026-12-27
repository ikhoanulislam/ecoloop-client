"use client";

import { AlertCircle, RefreshCw, PackageSearch } from "lucide-react";

type Props = {
  loading: boolean;
  error: string;
  empty: boolean;
  reload: () => void;
};

export default function CategoryFeedback({
  loading,
  error,
  empty,
  reload
}: Props) {

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading categories"
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-80 animate-pulse rounded-3xl bg-[#e8eee7]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-3xl border bg-[#f1f3ed] p-10 text-center"
      >
        <AlertCircle className="mx-auto text-green-800" />
        <h3 className="mt-4 text-xl font-bold">
          Categories unavailable
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          {error}
        </p>
        <button
          onClick={reload}
          className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl bg-[#123b2b] px-5 py-3 text-white"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  if (empty) {
    return (
      <div className="rounded-3xl border border-dashed p-12 text-center">
        <PackageSearch className="mx-auto text-green-800" size={36} />
        <h3 className="mt-4 font-bold">
          No active categories available
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Please check back later.
        </p>
      </div>
    );
  }

  return null;
}
