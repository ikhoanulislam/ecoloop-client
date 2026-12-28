"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getAdminAnalyticsSummary,
  getMonthlyAnalytics,
  getAreaAnalytics,
  getCenterAnalytics,
} from "./admin-analytics.api";

import type {
  AdminAnalyticsSummary,
  MonthlyAnalytics,
  AreaAnalytics,
  CenterAnalytics,
  AnalyticsResponse,
} from "./admin-analytics.types";

export interface AnalyticsSection<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
}

function initialSection<T>():
  AnalyticsSection<T> {
  return {
    data: null,
    loading: true,
    error: null,
    updatedAt: null,
  };
}

function useAnalyticsSection<T>(
  loader: () => Promise<AnalyticsResponse<T>>
) {
  const [state, setState] = useState<
    AnalyticsSection<T>
  >(() => initialSection<T>());

  const [revision, setRevision] =
    useState(0);

  const refresh = useCallback(() => {
    setRevision(value => value + 1);
  }, []);

  useEffect(() => {
    let active = true;

    setState(previous => ({
      ...previous,
      loading: true,
      error: null,
    }));

    async function load() {
      try {
        const response = await loader();

        if (!response.success ||
            response.data == null) {
          throw new Error(
            "Invalid analytics response"
          );
        }

        if (!active) return;

        setState({
          data: response.data,
          loading: false,
          error: null,
          updatedAt: new Date().toISOString(),
        });

      } catch (error) {
        if (!active) return;

        setState(previous => ({
          ...previous,
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load analytics",
        }));
      }
    }

    void load();

    return () => {
      active = false;
    };

  }, [loader, revision]);

  return {
    ...state,
    refresh,
  };
}

export function useAdminAnalytics() {

  const summary =
    useAnalyticsSection<AdminAnalyticsSummary>(
      getAdminAnalyticsSummary
    );

  const monthly =
    useAnalyticsSection<MonthlyAnalytics>(
      getMonthlyAnalytics
    );

  const areas =
    useAnalyticsSection<AreaAnalytics>(
      getAreaAnalytics
    );

  const centers =
    useAnalyticsSection<CenterAnalytics>(
      getCenterAnalytics
    );

  const refreshSummary = summary.refresh;
  const refreshMonthly = monthly.refresh;
  const refreshAreas = areas.refresh;
  const refreshCenters = centers.refresh;

  const refreshAll = useCallback(() => {
    refreshSummary();
    refreshMonthly();
    refreshAreas();
    refreshCenters();
  }, [
    refreshSummary,
    refreshMonthly,
    refreshAreas,
    refreshCenters,
  ]);

  const loading =
    summary.loading ||
    monthly.loading ||
    areas.loading ||
    centers.loading;

  const hasErrors = Boolean(
    summary.error ||
    monthly.error ||
    areas.error ||
    centers.error
  );

  return {
    summary,
    monthly,
    areas,
    centers,
    loading,
    hasErrors,
    refreshAll,
  };
}
