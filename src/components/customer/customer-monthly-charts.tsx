"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import CustomerChartPanel from "./customer-chart-panel";

import type {
  CustomerMonthlyAnalytics,
} from "@/features/analytics/customer-analytics.types";

import {
  formatCustomerAmount,
  formatCustomerWeight,
} from "@/features/analytics/customer-analytics.api";

interface Props {
  data: CustomerMonthlyAnalytics | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

const tooltipStyle = {
  backgroundColor: "#123B2B",
  border: "none",
  borderRadius: "12px",
  color: "#FFFFFF",
  fontSize: "12px",
};

const compactNumber =
  new Intl.NumberFormat("en-BD", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

export default function CustomerMonthlyCharts({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: Props) {

  const months = (data?.months ?? []).map(item => ({
    ...item,

    shortLabel:
      item.label.split(" ")[0],

    paidAmount:
      item.paidAmountMinor / 100,
  }));

  const totalWeight = months.reduce(
    (sum, item) => sum + item.collectedWeight,
    0
  );

  const totalPaid = months.reduce(
    (sum, item) => sum + item.paidAmountMinor,
    0
  );

  const totalCollections = months.reduce(
    (sum, item) => sum + item.collectedRequests,
    0
  );

  const totalPayments = months.reduce(
    (sum, item) => sum + item.paidRequests,
    0
  );

  const panelProps = {
    loading,
    error,
    hasData: data !== null,
    updatedAt,
    onRefresh,
  };

  return (

    <div className="grid min-w-0 gap-4 xl:grid-cols-2">

      <CustomerChartPanel
        {...panelProps}
        title="Waste collection trends"
        description="Actual collected weight over the last 12 months."
        empty={months.length === 0}
      >

        <div className="mb-5">

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Collected during this period
          </p>

          <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {formatCustomerWeight(totalWeight)}
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {totalCollections} recorded collections
          </p>

        </div>

        <div className="h-64 min-w-0 sm:h-72">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={months}
              margin={{
                top: 10,
                right: 5,
                left: -15,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="currentColor"
                strokeOpacity={0.1}
              />

              <XAxis
                dataKey="shortLabel"
                tickLine={false}
                axisLine={false}
                tick={{
                  fontSize: 10,
                  fill: "#94A3B8",
                }}
                minTickGap={10}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{
                  fontSize: 10,
                  fill: "#94A3B8",
                }}
                tickFormatter={value =>
                  compactNumber.format(Number(value))
                }
              />

              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: "#FFFFFF" }}
                labelStyle={{ color: "#C4EE91" }}
                cursor={{ fill: "#94A3B8", opacity: 0.1 }}
                labelFormatter={(_label, payload) =>
                  payload?.[0]?.payload?.label ?? _label
                }
                formatter={value => [
                  formatCustomerWeight(Number(value)),
                  "Collected",
                ]}
              />

              <Bar
                dataKey="collectedWeight"
                fill="#27845B"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
                isAnimationActive={false}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        {totalWeight === 0 && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            No collected weight recorded during this period.
          </p>
        )}

        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          Current month is partial. Timezone: Asia/Dhaka.
        </p>

      </CustomerChartPanel>

      <CustomerChartPanel
        {...panelProps}
        title="Payment trends"
        description="Verified collection fees over the last 12 months."
        empty={months.length === 0}
      >

        <div className="mb-5">

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Paid during this period
          </p>

          <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {formatCustomerAmount(totalPaid)}
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {totalPayments} monthly paid request records
          </p>

        </div>

        <div className="h-64 min-w-0 sm:h-72">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart
              data={months}
              margin={{
                top: 10,
                right: 5,
                left: -15,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="currentColor"
                strokeOpacity={0.1}
              />

              <XAxis
                dataKey="shortLabel"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 10,
                  fill: "#94A3B8",
                }}
                minTickGap={10}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 10,
                  fill: "#94A3B8",
                }}
                tickFormatter={value =>
                  compactNumber.format(Number(value))
                }
              />

              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: "#FFFFFF" }}
                labelStyle={{ color: "#C4EE91" }}
                labelFormatter={(_label, payload) =>
                  payload?.[0]?.payload?.label ?? _label
                }
                formatter={value => [
                  formatCustomerAmount(
                    Math.round(Number(value) * 100)
                  ),
                  "Paid",
                ]}
              />

              <Area
                type="linear"
                dataKey="paidAmount"
                stroke="#27845B"
                strokeWidth={2.5}
                fill="#A3D66D"
                fillOpacity={0.22}
                isAnimationActive={false}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

        {totalPaid === 0 && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            No positive payment amount recorded during this period.
          </p>
        )}

        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          Includes verified sandbox payments. Current month is partial.
        </p>

      </CustomerChartPanel>

    </div>

  );
}
