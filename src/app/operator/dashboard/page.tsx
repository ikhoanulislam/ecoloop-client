import DashboardWelcome from "@/components/dashboard/dashboard-welcome";
import Link from "next/link";

import {
  ClipboardList,
  CalendarDays,
  Truck,
  Recycle,
  ArrowRight
} from "lucide-react";

import StatCard from "@/components/dashboard/stat-card";
import StatusBadge from "@/components/dashboard/status-badge";
import EmptyState from "@/components/dashboard/empty-state";
import OperatorAnalytics from "@/components/operator/operator-analytics";

import { operatorRequests } from "@/data/operator-requests";
import { getActualWeight } from "@/features/operator/business-rules";

export default function OperatorDashboard() {
  const scheduled = operatorRequests.filter(
    r => r.status === "SCHEDULED"
  ).length;

  const collected = operatorRequests.reduce(
    (sum, request) => sum + getActualWeight(request), 0
  );

  const processed = operatorRequests
    .filter(r => r.processingStatus === "PROCESSED")
    .reduce((sum, request) => sum + getActualWeight(request), 0);

  const queue = operatorRequests.filter(r =>
    ["APPROVED", "SCHEDULED", "PAID"].includes(r.status)
  );

  const available = operatorRequests.length > 0;

  return (
    <div className="space-y-8">
      <DashboardWelcome role="operator"/>

      <section className="rounded-3xl bg-[#14532d] p-8 text-white md:p-10">
        <p className="text-xs font-bold tracking-widest text-green-200">
          OPERATOR WORKSPACE
        </p>

        <h2 className="mt-4 text-3xl font-bold md:text-4xl">
          Collection operations.
        </h2>

        <p className="mt-4 max-w-xl leading-7 text-green-100">
          Manage assigned collections, measure actual waste
          and record responsible recycling activities.
        </p>

        <Link
          href="/operator/requests"
          className="mt-7 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 font-semibold text-green-900"
        >
          View Assigned Requests <ArrowRight size={18} />
        </Link>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned Requests"
          value={available ? operatorRequests.length : "--"}
          icon={ClipboardList}
        />

        <StatCard
          label="Scheduled Pickups"
          value={available ? scheduled : "--"}
          icon={CalendarDays}
        />

        <StatCard
          label="Collected Waste"
          value={available ? `${collected} kg` : "--"}
          icon={Truck}
        />

        <StatCard
          label="Processed Waste"
          value={available ? `${processed} kg` : "--"}
          icon={Recycle}
        />
      </div>

      <OperatorAnalytics />

      <section className="rounded-2xl border bg-white p-6">
        <div className="mb-6 flex justify-between gap-3">
          <h3 className="text-xl font-bold">Action required</h3>

          <Link
            href="/operator/requests"
            className="text-sm font-semibold text-green-800"
          >
            View all
          </Link>
        </div>

        {queue.length === 0 ? (
          <EmptyState
            title="No actionable requests available"
            description="Assigned operations requiring attention will appear here."
          />
        ) : (
          <div className="divide-y">
            {queue.map(request => (
              <Link
                key={request.id}
                href={`/operator/requests/${request.id}`}
                className="flex flex-wrap items-center justify-between gap-4 py-5"
              >
                <div>
                  <p className="font-bold">{request.id}</p>

                  <p className="mt-1 text-sm text-slate-500">
                    {request.items.map(i => i.categoryName).join(", ")}
                  </p>
                </div>

                <StatusBadge status={request.status} />

                <span className="text-sm font-semibold text-green-800">
                  {request.status === "APPROVED"
                    ? "Schedule pickup"
                    : request.status === "SCHEDULED"
                      ? "Record collection"
                      : "Record recycling"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}


export const instant = false;

