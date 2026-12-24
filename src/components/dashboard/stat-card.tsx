import type { LucideIcon } from "lucide-react";

export default function StatCard({
  label,
  value,
  icon: Icon,
  description,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
}) {
  return (
    <article className="eco-enter rounded-xl border border-[#e0e7df] bg-white p-6 transition-shadow hover:shadow-md">

      <div className="flex items-center justify-between gap-4">

        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>

        <div className="rounded-lg bg-[#edf3e9] p-3 text-[#123b2b]">
          <Icon size={22} />
        </div>

      </div>

      <p className="mt-5 text-3xl font-semibold tracking-tight text-[#10221b]">
        {value}
      </p>

      {description && (
        <p className="mt-3 text-xs leading-5 text-slate-500">
          {description}
        </p>
      )}

      <div className="mt-5 h-0.5 w-10 bg-[#9acb78]" />

    </article>
  );
}
