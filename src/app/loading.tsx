import { Recycle } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f5faf4]"
    >
      <div className="rounded-3xl bg-[#14532d] p-6 text-white shadow-xl">
        <Recycle
          size={44}
          className="motion-safe:animate-spin"
          style={{ animationDuration: "5s" }}
        />
      </div>

      <h2 className="mt-6 text-3xl font-bold text-green-900">
        EcoLoop.
      </h2>

      <p className="mt-3 text-sm text-slate-500">
        Building a cleaner tomorrow
      </p>

      <div className="eco-skeleton mt-6 h-1.5 w-40 rounded-full" />

      <span className="sr-only">Loading page</span>
    </div>
  );
}
