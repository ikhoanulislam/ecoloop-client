"use client";

import { useId } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import AnalyticsPanel from "./analytics-panel";

import type {
  MonthlyAnalytics,
} from "@/features/analytics/admin-analytics.types";

import {
  formatAnalyticsRevenue,
  formatAnalyticsWeight,
} from "@/features/analytics/admin-analytics.api";

interface AdminMonthlyChartsProps {
  data: MonthlyAnalytics | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #E2E8F0",
  backgroundColor: "#FFFFFF",
  color: "#10221B",
  fontSize: "12px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
};

const compactNumber =
  new Intl.NumberFormat("en-BD", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

export default function AdminMonthlyCharts({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: AdminMonthlyChartsProps) {

  const gradientId = useId().replace(/:/g, "");

  const months = data?.months ?? [];

  const chartData = months.map(item => ({
    ...item,

    shortLabel: item.label.split(" ")[0],

    revenue:
      item.revenueMinor / 100,
  }));

  const totalWeight = months.reduce(
    (sum, item) =>
      sum + item.collectedWeight,
    0
  );

  const totalRevenueMinor = months.reduce(
    (sum, item) =>
      sum + item.revenueMinor,
    0
  );

  const totalCollections = months.reduce(
    (sum, item) =>
      sum + item.collectedRequests,
    0
  );

  const totalPaidRequests = months.reduce(
    (sum, item) =>
      sum + item.paidRequests,
    0
  );

  const period = months.length > 0
    ? `${months[0].label} - ${
        months[months.length - 1].label
      }`
    : "Last 12 months";

  const panelProps = {
    loading,
    error,
    hasData: data !== null,
    updatedAt,
    onRefresh,
    empty: months.length === 0,
  };

  return (
    <div className="grid min-w-0
      gap-4 xl:grid-cols-2">

      <AnalyticsPanel
        {...panelProps}
        title="Waste collection"
        description={`${period} | Actual weight`}
      >

        <div className="mb-5 flex flex-wrap
          items-end justify-between gap-3">

          <div>
            <p className="text-xs
              text-slate-500 dark:text-slate-400">
              Total collected in period
            </p>

            <p className="mt-1 text-2xl
              font-bold tracking-tight
              tabular-nums sm:text-3xl">

              {formatAnalyticsWeight(totalWeight)}
            </p>
          </div>

          <span className="rounded-full
            bg-[#E5F1E7] px-3 py-1.5
            text-xs font-semibold
            text-[#123B2B]
            dark:bg-green-500/10
            dark:text-green-300">

            {totalCollections} collections
          </span>
        </div>

        <div
          role="img"
          aria-label={`Monthly waste collection:
            ${formatAnalyticsWeight(totalWeight)}
            across ${months.length} months`}
          className="h-[250px] min-w-0
            w-full sm:h-[290px]"
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
          >
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 8,
                left: 0,
                bottom: 0,
              }}
            >

              <CartesianGrid
                vertical={false}
                stroke="currentColor"
                strokeOpacity={0.1}
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="shortLabel"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={12}
                tick={{
                  fontSize: 11,
                  fill: "currentColor",
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={46}
                domain={[0, "auto"]}
                tickFormatter={value =>
                  compactNumber.format(
                    Number(value)
                  )
                }
                tick={{
                  fontSize: 11,
                  fill: "currentColor",
                }}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{
                  color: "#10221B",
                  fontWeight: 700,
                }}
                itemStyle={{
                  color: "#123B2B",
                }}
                cursor={{
                  fill: "#27845B",
                  fillOpacity: 0.06,
                }}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.label ??
                  String(label)
                }
                formatter={value => [
                  formatAnalyticsWeight(
                    Number(value ?? 0)
                  ),
                  "Collected",
                ]}
              />

              <Bar
                dataKey="collectedWeight"
                name="Collected weight"
                fill="#27845B"
                radius={[6, 6, 0, 0]}
                maxBarSize={34}
                isAnimationActive={false}
              />

            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex items-center
          gap-2 text-xs text-slate-500
          dark:text-slate-400">

          <span className="h-2.5 w-2.5
            rounded-sm bg-[#27845B]"/>

          Actual collected weight (kg)
        </div>

        {totalWeight === 0 && (
          <p className="mt-3 text-xs
            text-slate-500">
            No collected waste recorded
            in this period.
          </p>
        )}

      </AnalyticsPanel>

      <AnalyticsPanel
        {...panelProps}
        title="Revenue performance"
        description={`${period} | Verified payments`}
      >

        <div className="mb-5 flex flex-wrap
          items-end justify-between gap-3">

          <div>
            <p className="text-xs
              text-slate-500 dark:text-slate-400">
              Gross revenue in period
            </p>

            <p className="mt-1 break-words
              text-2xl font-bold
              tracking-tight tabular-nums
              sm:text-3xl">

              {formatAnalyticsRevenue(
                totalRevenueMinor
              )}
            </p>
          </div>

          <span className="rounded-full
            bg-[#E5F1E7] px-3 py-1.5
            text-xs font-semibold
            text-[#123B2B]
            dark:bg-green-500/10
            dark:text-green-300">

            {totalPaidRequests} paid requests
          </span>
        </div>

        <div
          role="img"
          aria-label={`Monthly gross revenue:
            ${formatAnalyticsRevenue(
              totalRevenueMinor
            )}`}
          className="h-[250px] min-w-0
            w-full sm:h-[290px]"
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
          >
            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 8,
                left: 0,
                bottom: 0,
              }}
            >

              <defs>
                <linearGradient
                  id={gradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#27845B"
                    stopOpacity={0.24}
                  />

                  <stop
                    offset="100%"
                    stopColor="#27845B"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                stroke="currentColor"
                strokeOpacity={0.1}
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="shortLabel"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={12}
                tick={{
                  fontSize: 11,
                  fill: "currentColor",
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={54}
                domain={[0, "auto"]}
                tickFormatter={value =>
                  compactNumber.format(
                    Number(value)
                  )
                }
                tick={{
                  fontSize: 11,
                  fill: "currentColor",
                }}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{
                  color: "#10221B",
                  fontWeight: 700,
                }}
                itemStyle={{
                  color: "#123B2B",
                }}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.label ??
                  String(label)
                }
                formatter={value => [
                  formatAnalyticsRevenue(
                    Math.round(
                      Number(value ?? 0) * 100
                    )
                  ),
                  "Gross revenue",
                ]}
              />

              <Area
                type="linear"
                dataKey="revenue"
                name="Revenue"
                stroke="#27845B"
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />

            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex items-center
          gap-2 text-xs text-slate-500
          dark:text-slate-400">

          <span className="h-2.5 w-2.5
            rounded-full bg-[#27845B]"/>

          Verified gross payments (BDT)
        </div>

        {totalRevenueMinor === 0 && (
          <p className="mt-3 text-xs
            text-slate-500">
            No positive paid revenue recorded
            in this period.
          </p>
        )}

      </AnalyticsPanel>

    </div>
  );
}
