"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getCustomerAnalyticsSummary,
  getCustomerMonthlyAnalytics,
} from "./customer-analytics.api";

import type {
  CustomerAnalyticsResponse,
  CustomerAnalyticsSummary,
  CustomerMonthlyAnalytics,
} from "./customer-analytics.types";

export interface CustomerAnalyticsSection<T> {

  data: T | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
}

function useAnalyticsSection<T>(
  loader: () => Promise<
    CustomerAnalyticsResponse<T>
  >,
  customerId: string
) {

  const [revision, setRevision] =
    useState(0);

  const [state, setState] = useState<
    CustomerAnalyticsSection<T> & {
      ownerId: string;
    }
  >({
    ownerId: customerId,
    data: null,
    loading: true,
    error: null,
    updatedAt: null,
  });

  const refresh = useCallback(() => {

    setRevision(value => value + 1);

  }, []);

  useEffect(() => {

    let active = true;

    if (!customerId) {

      setState({
        ownerId: customerId,
        data: null,
        loading: false,
        error: null,
        updatedAt: null,
      });

      return;
    }

    setState(previous => ({

      ownerId: customerId,

      data:
        previous.ownerId === customerId
          ? previous.data
          : null,

      updatedAt:
        previous.ownerId === customerId
          ? previous.updatedAt
          : null,

      loading: true,
      error: null,
    }));

    async function load() {

      try {

        const response = await loader();

        if (!active) {
          return;
        }

        if (
          !response.success ||
          response.data == null
        ) {
          throw new Error(
            "Invalid analytics response"
          );
        }

        setState({
          ownerId: customerId,
          data: response.data,
          loading: false,
          error: null,
          updatedAt:
            new Date().toISOString(),
        });

      } catch (error) {

        if (!active) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load analytics";

        setState(previous => ({

          ...previous,

          loading: false,

          error: message,
        }));
      }
    }

    void load();

    return () => {
      active = false;
    };

  }, [loader, revision, customerId]);

  // Never expose previous account data
  // while the authenticated identity changes.

  const visibleState:
    CustomerAnalyticsSection<T> =
      state.ownerId === customerId &&
      customerId
        ? state
        : {
            data: null,
            loading: Boolean(customerId),
            error: null,
            updatedAt: null,
          };

  return {
    ...visibleState,
    refresh,
  };
}

export function useCustomerAnalytics(
  customerId: string
) {

  const summary =
    useAnalyticsSection<
      CustomerAnalyticsSummary
    >(
      getCustomerAnalyticsSummary,
      customerId
    );

  const monthly =
    useAnalyticsSection<
      CustomerMonthlyAnalytics
    >(
      getCustomerMonthlyAnalytics,
      customerId
    );

  const refreshSummary = summary.refresh;
  const refreshMonthly = monthly.refresh;

  const refreshAll = useCallback(() => {

    refreshSummary();
    refreshMonthly();

  }, [refreshSummary, refreshMonthly]);

  return {

    summary,

    monthly,

    loading:
      summary.loading ||
      monthly.loading,

    hasErrors: Boolean(
      summary.error ||
      monthly.error
    ),

    refreshAll,
  };
}
