"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#f1f3ed] p-6">

      <div className="max-w-lg text-center">

        <AlertTriangle size={50} className="mx-auto text-amber-600" />

        <h1 className="corp-heading mt-6 text-4xl">
          Something went wrong.
        </h1>

        <p className="mt-4 leading-7 text-slate-600">
          We could not complete your request. Please try again.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">

          <button
            onClick={reset}
            className="corp-button corp-dark"
          >
            <RefreshCw size={18} />
            Try again
          </button>

          <Link
            href="/"
            className="corp-button border border-green-900"
          >
            Homepage
          </Link>

        </div>

      </div>

    </main>
  );
}
