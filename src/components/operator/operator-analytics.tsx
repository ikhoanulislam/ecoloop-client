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
  Cell
} from "recharts";

import type {
  OperatorSummary
} from "@/features/requests/operator-summary.api";

const colors = [
  "#123b2b",
  "#39865b",
  "#84b96b",
  "#c4ee91",
  "#d4a94f",
  "#64748b",
  "#60a5fa",
  "#a78bfa",
  "#dc7373"
];

export default function OperatorAnalytics({
  summary
}: {
  summary: OperatorSummary;
}) {

  const materials = summary.materialDistribution.map(item => ({
    name: item.name,
    weight: Number(item.weight.toFixed(2))
  }));

  const statuses = summary.statusDistribution.map(item => ({
    name: item._id.replaceAll("_", " "),
    value: item.count
  }));

  return (
    <div className="grid min-w-0 gap-5 xl:grid-cols-[1.3fr_1fr]">

      <section className="min-w-0 rounded-2xl border bg-white p-5 sm:p-6">

        <h3 className="text-lg font-bold">
          Waste Collection
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Actual collected weight by material
        </p>

        {materials.length ? (

          <div className="mt-6 h-[280px] w-full">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={materials}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  unit=" kg"
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />

                <Bar
                  dataKey="weight"
                  name="Collected weight (kg)"
                  fill="#28794d"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={55}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        ) : (

          <div className="flex h-[280px] items-center justify-center text-sm text-slate-500">
            No collected waste recorded yet.
          </div>

        )}

      </section>

      <section className="min-w-0 rounded-2xl border bg-white p-5 sm:p-6">

        <h3 className="text-lg font-bold">
          Request Distribution
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Current status of assigned operations
        </p>

        {statuses.length ? (

          <>

            <div className="h-[220px] w-full">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={statuses}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                  >

                    {statuses.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={colors[index % colors.length]}
                      />
                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

            </div>

            <div className="grid grid-cols-2 gap-3">

              {statuses.map((item, index) => (

                <div
                  key={item.name}
                  className="flex items-center gap-2 text-xs"
                >

                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      background: colors[index % colors.length]
                    }}
                  />

                  <span className="text-slate-600">
                    {item.name}
                  </span>

                  <strong className="ml-auto">
                    {item.value}
                  </strong>

                </div>

              ))}

            </div>

          </>

        ) : (

          <div className="flex h-[280px] items-center justify-center text-sm text-slate-500">
            No assigned requests yet.
          </div>

        )}

      </section>

    </div>
  );
}
