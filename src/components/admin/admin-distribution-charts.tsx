"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import AnalyticsPanel from "./analytics-panel";

import type {
  AdminAnalyticsSummary,
} from "@/features/analytics/admin-analytics.types";

import {
  formatAnalyticsWeight,
} from "@/features/analytics/admin-analytics.api";

interface DistributionProps {
  data: AdminAnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
  onRefresh: () => void;
}

interface ChartItem {
  id: string;
  name: string;
  value: number;
  color: string;
}

const materialColors = [
  "#123B2B",
  "#27845B",
  "#80B65D",
  "#B9DC91",
  "#64748B",
  "#0E7490",
  "#D4A64A",
  "#8B7BB8",
  "#D97757",
  "#94A3B8",
];

const statusColors: Record<string, string> = {
  REQUESTED: "#E6B450",
  APPROVED: "#94A3B8",
  SCHEDULED: "#5795D5",
  COLLECTED: "#0E7490",
  AWAITING_PAYMENT: "#D97706",
  PAID: "#80B65D",
  COMPLETED: "#27845B",
  REJECTED: "#DC2626",
  CANCELLED: "#D66A6A",
};

const statusLabels: Record<string, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  SCHEDULED: "Scheduled",
  COLLECTED: "Collected",
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

const numberFormat =
  new Intl.NumberFormat("en-BD");

function getMaterialColor(id: string) {
  let hash = 0;

  for (const char of id) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  return materialColors[
    hash % materialColors.length
  ];
}

interface DonutProps {
  items: ChartItem[];
  totalLabel: string;
  formatValue: (value: number) => string;
}

function DistributionDonut({
  items,
  totalLabel,
  formatValue,
}: DonutProps) {

  const total = items.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <div className="min-w-0">

      <div className="relative mx-auto
        h-[240px] w-full max-w-[340px]">

        <div
          role="img"
          aria-label={`${totalLabel}: ${
            formatValue(total)
          }`}
          className="h-full w-full"
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
          >
            <PieChart>
              <Pie
                data={items}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="65%"
                outerRadius="88%"
                paddingAngle={items.length > 1 ? 2 : 0}
                stroke="none"
                isAnimationActive={false}
              >
                {items.map(item => (
                  <Cell
                    key={item.id}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  backgroundColor: "#FFFFFF",
                  color: "#10221B",
                  fontSize: "12px",
                }}
                itemStyle={{
                  color: "#10221B",
                }}
                formatter={(value, name) => [
                  formatValue(Number(value ?? 0)),
                  String(name),
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="pointer-events-none
          absolute inset-0 flex flex-col
          items-center justify-center px-16
          text-center">

          <p className="break-all text-xl
            font-bold tracking-tight
            tabular-nums sm:text-2xl">

            {formatValue(total)}
          </p>

          <p className="mt-1 text-[10px]
            font-medium uppercase
            tracking-wide text-slate-500
            dark:text-slate-400">

            {totalLabel}
          </p>
        </div>
      </div>

      <div className="mt-4 max-h-80
        space-y-3 overflow-y-auto pr-1">

        {items.map(item => {

          const percentage = total > 0
            ? item.value / total * 100
            : 0;

          return (
            <div
              key={item.id}
              className="space-y-2">

              <div className="flex items-center
                justify-between gap-3 text-xs">

                <div className="flex min-w-0
                  items-center gap-2">

                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5
                      shrink-0 rounded-sm"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="break-words
                    font-medium">
                    {item.name}
                  </span>
                </div>

                <div className="flex shrink-0
                  items-center gap-3">

                  <span className="font-bold
                    tabular-nums">

                    {formatValue(item.value)}
                  </span>

                  <span className="w-12
                    text-right tabular-nums
                    text-slate-500
                    dark:text-slate-400">

                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="h-1.5 overflow-hidden
                  rounded-full bg-slate-100
                  dark:bg-slate-800">

                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminDistributionCharts({
  data,
  loading,
  error,
  updatedAt,
  onRefresh,
}: DistributionProps) {

  const materials: ChartItem[] =
    (data?.materialDistribution ?? [])
      .filter(item => item.weight > 0)
      .map(item => ({
        id: item.categoryId,
        name: item.categoryName,
        value: item.weight,
        color: getMaterialColor(
          item.categoryId
        ),
      }))
      .sort((a, b) => b.value - a.value);

  const statuses: ChartItem[] =
    (data?.statusDistribution ?? [])
      .filter(item => item.count > 0)
      .map(item => ({
        id: item.status,

        name:
          statusLabels[item.status] ??
          item.status,

        value: item.count,

        color:
          statusColors[item.status] ??
          "#94A3B8",
      }))
      .sort((a, b) => b.value - a.value);

  const panelProps = {
    loading,
    error,
    hasData: data !== null,
    updatedAt,
    onRefresh,
  };

  return (
    <div className="grid min-w-0
      gap-4 xl:grid-cols-2">

      <AnalyticsPanel
        {...panelProps}
        title="Waste composition"
        description="Actual collected weight by category"
        empty={materials.length === 0}
      >
        <DistributionDonut
          items={materials}
          totalLabel="Collected waste"
          formatValue={formatAnalyticsWeight}
        />
      </AnalyticsPanel>

      <AnalyticsPanel
        {...panelProps}
        title="Request distribution"
        description="Current pickup request lifecycle"
        empty={statuses.length === 0}
      >
        <DistributionDonut
          items={statuses}
          totalLabel="Total requests"
          formatValue={value =>
            numberFormat.format(value)
          }
        />
      </AnalyticsPanel>

    </div>
  );
}
