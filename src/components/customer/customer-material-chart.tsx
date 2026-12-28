"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import CustomerChartPanel from "./customer-chart-panel";

import type {
  CustomerAnalyticsSummary,
} from "@/features/analytics/customer-analytics.types";

import {
  formatCustomerWeight,
} from "@/features/analytics/customer-analytics.api";

interface Props {
  data: CustomerAnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

const COLORS = [
  "#123B2B",
  "#27845B",
  "#80B65D",
  "#A3D66D",
  "#0D9488",
  "#64748B",
  "#D97706",
  "#6366F1",
];

function getColor(id: string) {

  let hash = 0;

  for (let index = 0; index < id.length; index++) {
    hash = (
      hash * 31 + id.charCodeAt(index)
    ) >>> 0;
  }

  return COLORS[hash % COLORS.length];
}

export default function CustomerMaterialChart({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: Props) {

  const materials = (
    data?.materialDistribution ?? []
  )
    .filter(item =>
      Number.isFinite(item.weight) &&
      item.weight > 0
    )
    .map(item => ({
      ...item,
      color: getColor(item.categoryId),
    }))
    .sort((a, b) => b.weight - a.weight);

  const total = materials.reduce(
    (sum, item) => sum + item.weight,
    0
  );

  return (

    <CustomerChartPanel
      title="Material contribution"
      description="All-time collected waste by material category."
      loading={loading}
      error={error}
      hasData={data !== null}
      empty={materials.length === 0}
      updatedAt={updatedAt}
      onRefresh={onRefresh}
    >

      <div className="grid min-w-0 items-center gap-5 sm:grid-cols-2">

        <div className="relative h-60 min-w-0">

          <ResponsiveContainer width="100%" height="100%">

            <PieChart>

              <Pie
                data={materials}
                dataKey="weight"
                nameKey="categoryName"
                innerRadius="62%"
                outerRadius="90%"
                paddingAngle={materials.length > 1 ? 2 : 0}
                stroke="none"
                isAnimationActive={false}
              >

                {materials.map(item => (

                  <Cell
                    key={item.categoryId}
                    fill={item.color}
                  />

                ))}

              </Pie>

              <Tooltip
                contentStyle={{
                  backgroundColor: "#123B2B",
                  border: "none",
                  borderRadius: "12px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
                itemStyle={{ color: "#FFFFFF" }}
                formatter={value =>
                  formatCustomerWeight(Number(value))
                }
              />

            </PieChart>

          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

            <p className="max-w-[45%] break-words text-center text-xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">

              {formatCustomerWeight(total)}

            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Collected
            </p>

          </div>

        </div>

        <div className="max-h-72 space-y-4 overflow-y-auto pr-1">

          {materials.map(item => {

            const percentage =
              total > 0
                ? item.weight / total * 100
                : 0;

            return (

              <div key={item.categoryId}>

                <div className="flex items-center gap-2">

                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <p className="min-w-0 flex-1 break-words text-sm font-medium text-slate-700 dark:text-slate-300">
                    {item.categoryName}
                  </p>

                  <p className="shrink-0 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatCustomerWeight(item.weight)}
                  </p>

                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: item.color,
                    }}
                  />

                </div>

                <p className="mt-1 text-right text-[11px] text-slate-500 dark:text-slate-400">
                  {percentage.toFixed(1)}%
                </p>

              </div>

            );

          })}

        </div>

      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">

        Based on actual measured collection weights.
        Collected material is not necessarily already recycled.

      </p>

    </CustomerChartPanel>

  );
}
