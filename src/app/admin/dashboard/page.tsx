import DashboardWelcome from "@/components/dashboard/dashboard-welcome";
import Link from "next/link";

import {
  Users,
  Truck,
  ClipboardList,
  Recycle,
  Wallet,
  Clock,
  Layers,
  MapPin,
  ArrowUpRight
} from "lucide-react";

import StatCard from "@/components/dashboard/stat-card";
import AdminAnalytics from "@/components/admin/admin-analytics";

import { demoRequests } from "@/data/demo-requests";
import { operatorRequests } from "@/data/operator-requests";
import { operators, adminPreview } from "@/data/admin-preview";

export default function AdminDashboard() {
  const requests = Array.from(
    new Map(
      [...demoRequests, ...operatorRequests]
        .map(request => [request.id, request])
    ).values()
  );

  const customers = new Set(
    requests.map(request => request.customerId)
  ).size;

  const collected = requests.reduce(
    (sum, request) => sum + request.items.reduce(
      (total, item) => total + (item.actualWeight ?? 0), 0
    ), 0
  );

  const revenue = requests
    .filter(request => request.paymentStatus === "PAID")
    .reduce((sum, request) => sum + (request.finalFee ?? 0), 0);

  const pending = requests.filter(
    request => request.status === "REQUESTED"
  ).length;

  const modules = [
    {
      name: "Waste Categories",
      description: "Manage categories and pricing",
      href: "/admin/categories",
      icon: Layers
    },
    {
      name: "Operators",
      description: "Manage collection personnel",
      href: "/admin/operators",
      icon: Users
    },
    {
      name: "Service Areas",
      description: "Manage collection coverage",
      href: "/admin/areas",
      icon: MapPin
    },
    {
      name: "Pickup Requests",
      description: "Review and assign requests",
      href: "/admin/requests",
      icon: ClipboardList
    },
    {
      name: "Recycling Centers",
      description: "Manage recovery destinations",
      href: "/admin/recycling-centers",
      icon: Recycle
    },
  ];

  return (
    <div className="space-y-8">
      <DashboardWelcome role="admin"/>

      <section className="rounded-3xl bg-[#14532d] p-8 text-white md:p-10">
        <p className="text-xs font-bold tracking-widest text-green-200">
          ADMINISTRATION WORKSPACE
        </p>

        <h2 className="mt-4 text-3xl font-bold md:text-4xl">
          Manage a greener future.
        </h2>

        <p className="mt-4 max-w-xl leading-7 text-green-100">
          Monitor platform activity, manage collection operations
          and improve recycling performance.
        </p>

        <Link
          href="/admin/requests"
          className="mt-7 inline-flex rounded-xl bg-white px-6 py-3 font-semibold text-green-900"
        >
          Review Pickup Requests
        </Link>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Customers with Requests"
          value={adminPreview ? customers : "--"}
          icon={Users}
        />

        <StatCard
          label="Active Operators"
          value={adminPreview
            ? operators.filter(o => o.active).length
            : "--"}
          icon={Truck}
        />

        <StatCard
          label="Total Requests"
          value={adminPreview ? requests.length : "--"}
          icon={ClipboardList}
        />

        <StatCard
          label="Collected Waste"
          value={adminPreview ? `${collected} kg` : "--"}
          icon={Recycle}
        />

        <StatCard
          label="Paid Collection Fees"
          value={adminPreview ? `BDT ${revenue}` : "--"}
          icon={Wallet}
        />

        <StatCard
          label="Pending Approval"
          value={adminPreview ? pending : "--"}
          icon={Clock}
        />
      </div>

      <AdminAnalytics requests={requests} />

      <section>
        <h3 className="mb-5 text-xl font-bold">Management modules</h3>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {modules.map(module => (
            <Link
              key={module.href}
              href={module.href}
              className="group rounded-2xl border bg-white p-6 transition hover:border-green-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-green-50 p-3 text-green-800">
                  <module.icon size={25} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-400 group-hover:text-green-800"
                />
              </div>

              <h4 className="mt-5 font-bold">{module.name}</h4>

              <p className="mt-2 text-sm text-slate-500">
                {module.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}


export const instant = false;

