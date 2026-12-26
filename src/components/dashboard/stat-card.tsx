import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  description
}: Props) {

  return (
    <article className="eco-stat-card h-full rounded-[20px] border border-[#dce5dc] bg-white p-6">

      <div className="flex items-center justify-between">

        <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#e4efdf] text-[#123b2b]">

          <Icon size={24} strokeWidth={1.8}/>

        </span>

        <span className="h-2 w-2 rounded-full bg-[#a4c99b]"/>

      </div>

      <p className="mt-6 text-sm font-medium text-[#64736b]">
        {label}
      </p>

      <p className="mt-2 break-words text-3xl font-semibold tracking-tight text-[#123b2b]">
        {value}
      </p>

      {description && (

        <p className="mt-3 text-xs leading-5 text-slate-500">
          {description}
        </p>

      )}

    </article>
  );
}
