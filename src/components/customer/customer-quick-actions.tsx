import Link from "next/link";

import {
  PlusCircle,
  ClipboardList,
  Wallet,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

const actions = [

  {
    title: "Request pickup",
    description: "Schedule a new collection",
    href: "/dashboard/request-pickup",
    icon: PlusCircle,
  },

  {
    title: "My requests",
    description: "Track collection progress",
    href: "/dashboard/requests",
    icon: ClipboardList,
  },

  {
    title: "Payments",
    description: "Manage collection fees",
    href: "/dashboard/payments",
    icon: Wallet,
  },

  {
    title: "My profile",
    description: "Manage account details",
    href: "/dashboard/profile",
    icon: UserRound,
  },

];

export default function CustomerQuickActions() {

  return (

    <section className="space-y-4">

      <div>

        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">

          Quick actions

        </h2>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

          Everything you need in one place.

        </p>

      </div>

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">

        {actions.map(action => {

          const Icon = action.icon;

          return (

            <Link
              key={action.href}
              href={action.href}
              className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800"
            >

              <div className="flex items-center justify-between">

                <div className="rounded-xl bg-[#EAF4E8] p-3 text-[#123B2B] dark:bg-emerald-950/50 dark:text-emerald-300">

                  <Icon size={21} />

                </div>

                <ArrowUpRight
                  size={17}
                  className="text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-600"
                />

              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">

                {action.title}

              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

                {action.description}

              </p>

            </Link>

          );
        })}

      </div>

    </section>

  );
}
