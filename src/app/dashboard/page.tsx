import DashboardWelcome from "@/components/dashboard/dashboard-welcome";
import Link from "next/link";
import {
  ClipboardList,
  CheckCircle2,
  Recycle,
  Wallet,
  Plus
} from "lucide-react";

import StatCard from "@/components/dashboard/stat-card";
import EmptyState from "@/components/dashboard/empty-state";
import StatusBadge from "@/components/dashboard/status-badge";
import CustomerAnalytics from "@/components/customer/customer-analytics";
import { demoRequests } from "@/data/demo-requests";

export default function CustomerDashboard() {
  const completed = demoRequests.filter(
    r => r.status === "COMPLETED"
  ).length;

  const collectedWeight = demoRequests.reduce(
    (sum, request) => sum + request.items.reduce(
      (total, item) => total + (item.actualWeight ?? 0), 0
    ), 0
  );

  const due = demoRequests
    .filter(r =>
      r.status === "AWAITING_PAYMENT" &&
      r.paymentStatus !== "PAID"
    )
    .reduce((sum, r) => sum + (r.finalFee ?? 0), 0);

  const recent = [...demoRequests]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const available = demoRequests.length > 0;

  return (
    <div className="space-y-8">
      <DashboardWelcome role="customer"/>

      <section className="rounded-3xl bg-[#14532d] p-8 text-white md:p-10">
        <p className="text-xs font-bold tracking-widest text-green-200">
          CUSTOMER WORKSPACE
        </p>

        <h2 className="mt-4 text-3xl font-bold md:text-4xl">
          Your sustainable journey.
        </h2>

        <p className="mt-4 max-w-xl leading-7 text-green-100">
          Manage your pickups, track collections and recycle responsibly.
        </p>

        <Link
          href="/dashboard/request-pickup"
          className="mt-7 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 font-semibold text-green-900"
        >
          <Plus size={20} /> Request Waste Pickup
        </Link>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Requests"
          value={available ? demoRequests.length : "--"}
          icon={ClipboardList}
        />

        <StatCard
          label="Completed"
          value={available ? completed : "--"}
          icon={CheckCircle2}
        />

        <StatCard
          label="Waste Collected"
          value={available ? `${collectedWeight} kg` : "--"}
          icon={Recycle}
        />

        <StatCard
          label="Pending Payment"
          value={available ? `BDT ${due}` : "--"}
          icon={Wallet}
        />
      </div>

      <CustomerAnalytics />

      <section className="rounded-2xl border bg-white p-6">
        <div className="mb-6 flex justify-between gap-3">
          <h3 className="text-xl font-bold">Recent Requests</h3>

          <Link
            href="/dashboard/requests"
            className="text-sm font-semibold text-green-800"
          >
            View all
          </Link>
        </div>

        {!recent.length ? (
          <EmptyState
            title="No records available"
            description="Your recent collections will appear here."
          />
        ) : (
          <div className="divide-y">
            {recent.map(request => (
              <Link
                key={request.id}
                href={`/dashboard/requests/${request.id}`}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-semibold">{request.id}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {request.items.map(i => i.categoryName).join(", ")}
                  </p>
                </div>

                <StatusBadge status={request.status} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}


export const instant = false;

