import { apiRequest } from "@/lib/api-client";

import type {
  AnalyticsResponse,
  AdminAnalyticsSummary,
  MonthlyAnalytics,
  AreaAnalytics,
  CenterAnalytics,
  AdminAnalyticsData,
} from "./admin-analytics.types";

const BASE = "/api/admin/analytics";

export function getAdminAnalyticsSummary() {
  return apiRequest<
    AnalyticsResponse<AdminAnalyticsSummary>
  >(
    `${BASE}/summary`,
    { method: "GET" },
    true
  );
}

export function getMonthlyAnalytics() {
  return apiRequest<
    AnalyticsResponse<MonthlyAnalytics>
  >(
    `${BASE}/monthly`,
    { method: "GET" },
    true
  );
}

export function getAreaAnalytics() {
  return apiRequest<
    AnalyticsResponse<AreaAnalytics>
  >(
    `${BASE}/areas`,
    { method: "GET" },
    true
  );
}

export function getCenterAnalytics() {
  return apiRequest<
    AnalyticsResponse<CenterAnalytics>
  >(
    `${BASE}/centers`,
    { method: "GET" },
    true
  );
}

export async function getAdminAnalytics():
  Promise<AdminAnalyticsData> {

  const [
    summary,
    monthly,
    areas,
    centers,
  ] = await Promise.all([
    getAdminAnalyticsSummary(),
    getMonthlyAnalytics(),
    getAreaAnalytics(),
    getCenterAnalytics(),
  ]);

  return {
    summary: summary.data,
    monthly: monthly.data,
    areas: areas.data,
    centers: centers.data,
  };
}

const currencyFormatter =
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const weightFormatter =
  new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  });

export function formatAnalyticsRevenue(
  amountMinor: number
): string {
  return currencyFormatter.format(
    amountMinor / 100
  );
}

export function formatAnalyticsWeight(
  weight: number
): string {
  return `${weightFormatter.format(weight)} kg`;
}

export function formatRecoveryRate(
  rate: number | null
): string {
  return rate === null
    ? "Not available"
    : `${rate.toFixed(1)}%`;
}
