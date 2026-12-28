"use client";

import Link from "next/link";

import {
  Leaf,
  LoaderCircle,
  ShieldAlert,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";

import {
  useCustomerAnalytics,
} from "@/features/analytics/use-customer-analytics";

import CustomerDashboardHeader from "./customer-dashboard-header";
import CustomerLiveKpis from "./customer-live-kpis";
import CustomerEnvironmentalImpact from "./customer-environmental-impact";
import CustomerMonthlyCharts from "./customer-monthly-charts";
import CustomerMaterialChart from "./customer-material-chart";
import CustomerRecentActivity from "./customer-recent-activity";
import CustomerQuickActions from "./customer-quick-actions";

interface WorkspaceProps {
  customerId: string;
  customerName: string;
}

function CustomerWorkspace({
  customerId,
  customerName,
}: WorkspaceProps) {

  const {
    summary,
    monthly,
    loading,
    hasErrors,
    refreshAll,
  } = useCustomerAnalytics(customerId);

  const summaryProps = {

    data: summary.data,

    loading: summary.loading,

    error: summary.error,

    updatedAt: summary.updatedAt,

    onRefresh: summary.refresh,

  };

  return (

    <div className="min-w-0 space-y-6 pb-6 sm:space-y-8">

      <CustomerDashboardHeader
        customerName={customerName}
        loading={loading}
        hasErrors={hasErrors}
        onRefresh={refreshAll}
      />

      <CustomerLiveKpis
        data={summary.data}
        loading={summary.loading}
        error={summary.error}
        onRefresh={summary.refresh}
      />

      <section className="min-w-0 space-y-4">

        <div>

          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">

            Sustainability overview

          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

            Understand your collection contribution
            and recorded recycling outcomes.

          </p>

        </div>

        <div className="grid min-w-0 gap-4 xl:grid-cols-2">

          <CustomerEnvironmentalImpact
            {...summaryProps}
          />

          <CustomerMaterialChart
            {...summaryProps}
          />

        </div>

      </section>

      <section className="min-w-0 space-y-4">

        <div>

          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">

            Your activity over time

          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">

            Track collection and payment trends
            across the latest 12 calendar months.

          </p>

        </div>

        <CustomerMonthlyCharts
          data={monthly.data}
          loading={monthly.loading}
          error={monthly.error}
          updatedAt={monthly.updatedAt}
          onRefresh={monthly.refresh}
        />

      </section>

      <CustomerRecentActivity
        {...summaryProps}
      />

      <CustomerQuickActions />

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">

        <div className="flex items-center gap-2">

          <Leaf
            size={16}
            className="text-emerald-600 dark:text-emerald-400"
          />

          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">

            Collect. Recycle. Renew.

          </p>

        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">

          Personal analytics | Asia/Dhaka | BDT

        </p>

      </footer>

    </div>

  );
}

export default function LiveCustomerDashboard() {

  const {
    data: session,
    isPending,
    error,
  } = useSession();

  if (isPending) {

    return (

      <div
        role="status"
        className="flex min-h-[50vh] flex-col items-center justify-center gap-3"
      >

        <LoaderCircle
          size={32}
          className="text-emerald-600 motion-safe:animate-spin"
        />

        <p className="text-sm text-slate-500 dark:text-slate-400">

          Preparing your dashboard...

        </p>

      </div>

    );
  }

  if (error || !session?.user?.id) {

    return (

      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">

        <ShieldAlert
          size={36}
          className="mx-auto text-amber-600"
        />

        <h1 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">

          Session unavailable

        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

          Please sign in again to access
          your personal dashboard.

        </p>

        <Link
          href="/login"
          className="mt-5 inline-flex rounded-xl bg-[#123B2B] px-5 py-3 text-sm font-semibold text-white"
        >

          Sign in

        </Link>

      </div>

    );
  }

  return (

    <CustomerWorkspace
      key={session.user.id}
      customerId={session.user.id}
      customerName={session.user.name}
    />

  );
}
