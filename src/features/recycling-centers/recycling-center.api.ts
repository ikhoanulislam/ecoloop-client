import { apiRequest } from "@/lib/api-client";

import type {
  RecyclingCenterInput,
  RecyclingCenterQuery,
  RecyclingCenterResponse,
  RecyclingCenterListResponse,
  ActiveRecyclingCenterResponse,
} from "./recycling-center.types";

const ADMIN_BASE = "/api/admin/recycling-centers";
const OPERATOR_BASE = "/api/operator/recycling-centers";

export function getRecyclingCenters(
  query: RecyclingCenterQuery = {}
) {
  const params = new URLSearchParams();

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  params.set("status", query.status ?? "all");
  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 10));

  return apiRequest<RecyclingCenterListResponse>(
    `${ADMIN_BASE}?${params.toString()}`,
    {},
    true
  );
}

export function createRecyclingCenter(
  input: RecyclingCenterInput
) {
  return apiRequest<RecyclingCenterResponse>(
    ADMIN_BASE,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    true
  );
}

export function updateRecyclingCenter(
  id: string,
  input: Partial<RecyclingCenterInput>
) {
  return apiRequest<RecyclingCenterResponse>(
    `${ADMIN_BASE}/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
    true
  );
}

export function setRecyclingCenterStatus(
  id: string,
  active: boolean
) {
  return updateRecyclingCenter(id, { active });
}

export function getActiveRecyclingCenters() {
  return apiRequest<ActiveRecyclingCenterResponse>(
    OPERATOR_BASE,
    {},
    true
  );
}

export function getCenterPerformance(
  id: string,
  signal?: AbortSignal
) {
  return apiRequest<{
    success: boolean;
    data: import("./recycling-center.types").CenterPerformance;
  }>(
    `${ADMIN_BASE}/${encodeURIComponent(id)}/performance`,
    { signal },
    true
  );
}
