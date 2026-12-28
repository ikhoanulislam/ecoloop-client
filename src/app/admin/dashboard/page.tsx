"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
  AreaChart, Area
} from "recharts";

import AdminDashboardHeader from "@/components/admin/admin-dashboard-header";
import AdminLiveKpis from "@/components/admin/admin-live-kpis";
import { useAdminAnalytics } from "@/features/analytics/use-admin-analytics";

const money = (value: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT"
  }).format(value / 100);

const weight = (value: number) =>
  `${value.toLocaleString("en-BD")} kg`;

function Panel({
  title, loading, error, retry, children
}: {
  title: string;
  loading: boolean;
  error: string | null;
  retry: () => void;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-bold">{title}</h2>
        <button onClick={retry} disabled={loading}
          className="text-xs font-semibold text-green-700 disabled:opacity-50 dark:text-green-300">
          Refresh
        </button>
      </div>

      {loading && (
        <p role="status" className="text-sm text-slate-500">
          Loading analytics...
        </p>
      )}

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {children}
    </section>
  );
}

export default function AdminDashboardPage() {
  const {
    summary, monthly, areas, centers,
    loading, hasErrors, refreshAll
  } = useAdminAnalytics();

  const months = monthly.data?.months.map(item => ({
    ...item,
    revenue: item.revenueMinor / 100
  })) ?? [];

  return (
    <div className="min-w-0 space-y-6">

      <AdminDashboardHeader
        loading={loading}
        hasErrors={hasErrors}
        onRefresh={refreshAll}
      />

      <AdminLiveKpis
        data={summary.data}
        loading={summary.loading}
        error={summary.error}
        onRefresh={summary.refresh}
      />

      <div className="grid gap-4 lg:grid-cols-2">

        <Panel title="Monthly waste collection"
          loading={monthly.loading}
          error={monthly.error}
          retry={monthly.refresh}>

          {monthly.data && (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={months}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                  <XAxis dataKey="label" fontSize={10}/>
                  <YAxis fontSize={11}/>
                  <Tooltip/>
                  <Bar dataKey="collectedWeight" name="Collected (kg)"
                    fill="#34845C" radius={[5,5,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Monthly verified revenue (BDT)"
          loading={monthly.loading}
          error={monthly.error}
          retry={monthly.refresh}>

          {monthly.data && (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={months}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                  <XAxis dataKey="label" fontSize={10}/>
                  <YAxis fontSize={11}/>
                  <Tooltip/>
                  <Area type="monotone" dataKey="revenue"
                    stroke="#123B2B" fill="#C4EE91"
                    strokeWidth={2}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Request status distribution"
          loading={summary.loading}
          error={summary.error}
          retry={summary.refresh}>

          {summary.data?.statusDistribution.map(item => (
            <div key={item.status} className="mb-4">
              <div className="mb-2 flex justify-between text-xs">
                <span>{item.status.replaceAll("_", " ")}</span>
                <strong>{item.count}</strong>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full rounded-full bg-green-600"
                  style={{
                    width: `${summary.data!.totalRequests
                      ? item.count / summary.data!.totalRequests * 100
                      : 0}%`
                  }}/>
              </div>
            </div>
          ))}

          {summary.data?.totalRequests === 0 && (
            <p className="text-sm text-slate-500">No requests yet.</p>
          )}
        </Panel>

        <Panel title="Collected material distribution"
          loading={summary.loading}
          error={summary.error}
          retry={summary.refresh}>

          {summary.data?.materialDistribution.map(item => (
            <div key={item.categoryId}
              className="flex justify-between gap-3 border-b py-3 text-sm dark:border-white/10">
              <span>{item.categoryName}</span>
              <strong>{weight(item.weight)}</strong>
            </div>
          ))}

          {summary.data?.materialDistribution.length === 0 && (
            <p className="text-sm text-slate-500">No collection data yet.</p>
          )}
        </Panel>
      </div>

      <Panel title="Service area performance"
        loading={areas.loading}
        error={areas.error}
        retry={areas.refresh}>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {areas.data?.areas.map(area => (
            <article key={area.areaId}
              className="rounded-xl border p-4 dark:border-white/10">
              <h3 className="font-bold">{area.areaName}</h3>
              <p className="text-xs text-slate-500">{area.city}</p>
              <p className="mt-4 text-xl font-bold text-green-700 dark:text-green-300">
                {weight(area.collectedWeight)}
              </p>
              <p className="mt-2 text-sm">{area.totalRequests} requests</p>
              <p className="text-sm">{money(area.revenueMinor)}</p>
              <p className="mt-2 text-xs text-slate-500">
                Completion: {area.completionRate?.toFixed(1) ?? "N/A"}%
              </p>
            </article>
          ))}
        </div>

        {areas.data?.areas.length === 0 && (
          <p className="text-sm text-slate-500">No area activity yet.</p>
        )}
      </Panel>

      <Panel title="Recycling facility performance"
        loading={centers.loading}
        error={centers.error}
        retry={centers.refresh}>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {centers.data?.facilities.map(center => (
            <article key={center.centerId}
              className="rounded-xl border p-4 dark:border-white/10">
              <h3 className="font-bold">{center.centerName}</h3>
              <p className="text-xs text-slate-500">{center.city}</p>
              <p className="mt-4 text-2xl font-bold text-green-700 dark:text-green-300">
                {center.recoveryRate === null
                  ? "N/A"
                  : `${center.recoveryRate.toFixed(1)}%`}
              </p>
              <p className="text-xs text-slate-500">Recovery rate</p>
              <p className="mt-3 text-sm">
                {weight(center.totalCollected)} processed
              </p>
              <p className="text-sm">
                {center.processedRequests} requests
              </p>
              <p className="mt-2 text-xs">
                {center.archived ? "Archived" : center.active ? "Active" : "Inactive"}
              </p>
            </article>
          ))}
        </div>

        {centers.data?.facilities.length === 0 && (
          <p className="text-sm text-slate-500">No facilities available.</p>
        )}
      </Panel>

      <Panel title="Recent pickup requests"
        loading={summary.loading}
        error={summary.error}
        retry={summary.refresh}>

        <div className="divide-y dark:divide-white/10">
          {summary.data?.recentRequests.map(request => (
            <div key={request._id}
              className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="break-all text-sm font-semibold">
                  {request.requestNumber}
                </p>
                <p className="text-xs text-slate-500">
                  {request.customerName} · {request.areaName}
                </p>
              </div>
              <span className="rounded-lg bg-green-50 px-3 py-2 text-xs text-green-800">
                {request.status.replaceAll("_", " ")}
              </span>
            </div>
          ))}
        </div>

        {summary.data?.recentRequests.length === 0 && (
          <p className="text-sm text-slate-500">No recent requests.</p>
        )}

        <Link href="/admin/requests"
          className="mt-4 inline-block text-sm font-semibold text-green-700 dark:text-green-300">
          View all requests
        </Link>
      </Panel>
    </div>
  );
}
