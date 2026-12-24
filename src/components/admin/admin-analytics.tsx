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

import type { WasteRequest } from "@/types/request";

const colors = [
  "#14532d", "#22c55e", "#86b99b",
  "#d4a64a", "#64748b", "#94a3b8"
];

export default function AdminAnalytics({
  requests
}: {
  requests: WasteRequest[];
}) {
  const weights: Record<string, number> = {};
  const statuses: Record<string, number> = {};

  for (const request of requests) {
    statuses[request.status] =
      (statuses[request.status] ?? 0) + 1;

    for (const item of request.items) {
      weights[item.categoryName] =
        (weights[item.categoryName] ?? 0) +
        (item.actualWeight ?? 0);
    }
  }

  const categoryData = Object.entries(weights).map(
    ([name, weight]) => ({ name, weight })
  );

  const statusData = Object.entries(statuses).map(
    ([name, value]) => ({
      name: name.replaceAll("_", " "),
      value
    })
  );

  if (!requests.length) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
        Platform analytics are not connected yet.
      </div>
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
                fill="#14532d"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="min-w-0 rounded-2xl border bg-white p-6">
        <h3 className="text-xl font-bold">Request distribution</h3>

        <div className="mt-6 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={95}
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
