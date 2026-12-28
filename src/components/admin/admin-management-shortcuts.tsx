import Link from "next/link";

import {
  Layers,
  Users,
  MapPin,
  ClipboardList,
  Factory,
  ArrowUpRight,
} from "lucide-react";

const modules = [
  {
    title: "Waste categories",
    description: "Manage materials, images and collection pricing.",
    href: "/admin/categories",
    icon: Layers,
  },
  {
    title: "Operators",
    description: "Manage collection personnel and availability.",
    href: "/admin/operators",
    icon: Users,
  },
  {
    title: "Service areas",
    description: "Manage locations and collection coverage.",
    href: "/admin/areas",
    icon: MapPin,
  },
  {
    title: "Pickup requests",
    description: "Review, assign and monitor customer requests.",
    href: "/admin/requests",
    icon: ClipboardList,
  },
  {
    title: "Recycling centers",
    description: "Manage material recovery facilities.",
    href: "/admin/recycling-centers",
    icon: Factory,
  },
];

export default function AdminManagementShortcuts() {

  return (
    <section className="space-y-4">

      <div>
        <h2 className="text-base font-bold">
          Management workspace
        </h2>

        <p className="mt-1 text-xs
          text-slate-500
          dark:text-slate-400">

          Quick access to platform operations.
        </p>
      </div>

      <div className="grid gap-3
        sm:grid-cols-2 xl:grid-cols-3
        2xl:grid-cols-5">

        {modules.map(module => (

          <Link
            key={module.href}
            href={module.href}
            className="group min-w-0
              rounded-2xl border
              border-slate-200 bg-white
              p-4 shadow-sm transition
              hover:border-green-400
              hover:shadow-md
              focus-visible:outline-2
              focus-visible:outline-green-600
              dark:border-white/10
              dark:bg-slate-900">

            <div className="flex
              items-center justify-between
              gap-2">

              <div className="rounded-xl
                bg-[#E5F1E7] p-3
                text-[#123B2B]
                dark:bg-green-500/10
                dark:text-green-300">

                <module.icon size={21}/>
              </div>

              <ArrowUpRight
                size={16}
                className="text-slate-400
                  transition-colors
                  group-hover:text-green-700"
              />
            </div>

            <h3 className="mt-4
              text-sm font-bold">

              {module.title}
            </h3>

            <p className="mt-2 text-xs
              leading-relaxed
              text-slate-500
              dark:text-slate-400">

              {module.description}
            </p>

          </Link>
        ))}
      </div>
    </section>
  );
}
