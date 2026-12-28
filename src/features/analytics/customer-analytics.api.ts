import { apiRequest } from "@/lib/api-client";

import type {
  CustomerAnalyticsResponse,
  CustomerAnalyticsSummary,
  CustomerMonthlyAnalytics,
} from "./customer-analytics.types";

const BASE = "/api/customer/analytics";

export function getCustomerAnalyticsSummary() {

  return apiRequest<
    CustomerAnalyticsResponse<
      CustomerAnalyticsSummary
    >
  >(
    `${BASE}/summary`,
    { method: "GET" },
    true
  );
}

export function getCustomerMonthlyAnalytics() {

  return apiRequest<
    CustomerAnalyticsResponse<
      CustomerMonthlyAnalytics
    >
  >(
    `${BASE}/monthly`,
    { method: "GET" },
    true
  );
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

export function formatCustomerAmount(
  amountMinor: number
): string {

  return currencyFormatter.format(
    amountMinor / 100
  );
}

export function formatCustomerWeight(
  weight: number
): string {

  return `${weightFormatter.format(weight)} kg`;
}

export function formatCustomerRecoveryRate(
  rate: number | null
): string {

  return rate === null
    ? "Not available"
    : `${rate.toFixed(1)}%`;
}
