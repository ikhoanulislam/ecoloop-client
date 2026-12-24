"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import { demoRequests } from "@/data/demo-requests";
import EmptyState from "@/components/dashboard/empty-state";

const colors = [
  "#14532d",
  "#22c55e",
  "#86b99b",
  "#d4a64a",
  "#64748b"
];

export default function CustomerAnalytics() {
  const categoryTotals: Record<string, number> = {};
  const statusTotals: Record<string, number> = {};

  for (const request of demoRequests) {
    statusTotals[request.status] =
      (statusTotals[request.status] || 0) + 1;

    for (const item of request.items) {
      categoryTotals[item.categoryName] =
        (categoryTotals[item.categoryName] || 0) +
        (item.actualWeight ?? 0);
    }
  }

  const categoryData = Object.entries(categoryTotals).map(
    ([name, weight]) => ({ name, weight })
  );

  const statusData = Object.entries(statusTotals).map(
    ([name, value]) => ({
      name: name.toLowerCase().replaceAll("_", " "),
      value,
    })
  );

  if (!demoRequests.length) {
    return (
      <EmptyState
        title="Analytics unavailable"
        description="Charts will be generated from your collection records after the live service is connected."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">

      <section className="min-w-0 rounded-2xl border bg-white p-6">
        <h3 className="text-xl font-bold">Waste collection</h3>
        <p className="mt-2 text-sm text-slate-500">
          Actual collected weight by category
        </p>

        <div className="mt-6 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis unit=" kg" />
              <Tooltip />
              <Bar
                dataKey="weight"
                name="Collected kg"
                fill="#15803d"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="min-w-0 rounded-2xl border bg-white p-6">
        <h3 className="text-xl font-bold">Request distribution</h3>
        <p className="mt-2 text-sm text-slate-500">
          Breakdown by collection status
        </p>

        <div className="mt-6 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
              >
                {statusData.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={colors[index % colors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

    </div>
  );
}
