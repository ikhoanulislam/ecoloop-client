"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import { operatorRequests } from "@/data/operator-requests";
import EmptyState from "@/components/dashboard/empty-state";

export default function OperatorAnalytics() {
  const totals: Record<
    string,
    { estimated: number; actual: number }
  > = {};

  for (const request of operatorRequests) {
    for (const item of request.items) {
      const current = totals[item.categoryName] ?? {
        estimated: 0,
        actual: 0,
      };

      totals[item.categoryName] = {
        estimated: current.estimated + item.estimatedWeight,
        actual: current.actual + (item.actualWeight ?? 0),
      };
    }
  }

  const data = Object.entries(totals).map(([name, value]) => ({
    name,
    ...value,
  }));

  if (!data.length) {
    return (
      <EmptyState
        title="Analytics unavailable"
        description="Collection performance will be calculated from assigned requests."
      />
    );
  }

  return (
    <section className="min-w-0 rounded-2xl border bg-white p-6">
      <h3 className="text-xl font-bold">Collection performance</h3>

      <p className="mt-2 text-sm text-slate-500">
        Estimated versus actual collected weight
      </p>

      <div className="mt-6 h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis unit=" kg" />
            <Tooltip />
            <Legend />

            <Bar
              dataKey="estimated"
              name="Estimated"
              fill="#a7d7b5"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="actual"
              name="Collected"
              fill="#14532d"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
