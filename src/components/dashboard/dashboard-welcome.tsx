import Link from "next/link";

import {
  Truck,
  ClipboardList,
  LayoutDashboard,
  ArrowUpRight
} from "lucide-react";

import type { UserRole } from "@/types/auth";

const config = {
  customer: {
    title: "Small actions. Big impact.",
    description: "Manage your pickups, payments and recycling journey.",
    action: "Request a pickup",
    href: "/dashboard/request-pickup",
    icon: Truck,
    background: "bg-[#123b2b]",
    light: false
  },
  operator: {
    title: "Make every collection count.",
    description: "Manage assigned pickups and responsible material recovery.",
    action: "View assigned requests",
    href: "/operator/requests",
    icon: ClipboardList,
    background: "bg-[#c4ee91]",
    light: true
  },
  admin: {
    title: "Manage a smarter ecosystem.",
    description: "Oversee collection operations, service areas and platform performance.",
    action: "Manage requests",
    href: "/admin/requests",
    icon: LayoutDashboard,
    background: "bg-[#10221b]",
    light: false
  }
};

export default function DashboardWelcome({
  role
}: {
  role: UserRole;
}) {

  const data = config[role];
  const Icon = data.icon;

  return (
    <section className={`relative mb-8 isolate overflow-hidden rounded-[24px] p-7 md:p-10 ${data.background} ${
      data.light ? "text-[#123b2b]" : "text-white"
    }`}>

      <div aria-hidden="true" className="absolute -right-12 -top-20 h-80 w-80 rounded-full border-[45px] border-current opacity-5"/>

      <div aria-hidden="true" className="absolute -bottom-20 right-20 h-64 w-64 rounded-full border-[35px] border-current opacity-5"/>

      <div className="relative flex items-center justify-between gap-8">

        <div className="min-w-0">

          <p className={`text-xs font-semibold uppercase tracking-widest ${
            data.light ? "text-[#28724d]" : "text-[#c4ee91]"
          }`}>
            {role} workspace
          </p>

          <h1 className="mt-5 max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
            {data.title}
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 opacity-80">
            {data.description}
          </p>

          <Link
            href={data.href}
            className={`mt-7 inline-flex items-center gap-3 rounded-xl px-5 py-3.5 text-sm font-semibold ${
              data.light
                ? "bg-[#123b2b] text-white"
                : "bg-[#c4ee91] text-[#123b2b]"
            }`}
          >
            {data.action}
            <ArrowUpRight size={18}/>
          </Link>

        </div>

        <div className="hidden h-36 w-36 shrink-0 place-items-center rounded-[32px] border border-current/15 bg-white/10 md:grid">

          <Icon size={64} strokeWidth={1.3}/>

        </div>

      </div>

    </section>
  );
}
