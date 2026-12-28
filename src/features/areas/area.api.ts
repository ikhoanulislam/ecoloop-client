import { apiRequest } from "@/lib/api-client";

import type {
  ServiceArea,
  AreaInput,
  AreaQuery,
  AreaListResponse
} from "./area.types";

function queryString(query: AreaQuery) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  return params.toString();
}

export function getPublicAreas(
  query: Omit<AreaQuery, "status"> = {}
) {
  return apiRequest<AreaListResponse>(
    `/api/areas?${queryString(query)}`
  );
}

export function getAdminAreas(query: AreaQuery = {}) {
  return apiRequest<AreaListResponse>(
    `/api/areas/admin?${queryString(query)}`,
    {},
    true
  );
}

export function createArea(input: AreaInput) {
  return apiRequest<{ success: boolean; data: ServiceArea }>(
    "/api/areas",
    {
      method: "POST",
      body: JSON.stringify(input)
    },
    true
  );
}

export function updateArea(
  id: string,
  input: Partial<AreaInput>
) {
  return apiRequest<{ success: boolean; data: ServiceArea }>(
    `/api/areas/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input)
    },
    true
  );
}

export function deactivateArea(id: string) {
  return apiRequest<{ success: boolean; data: ServiceArea }>(
    `/api/areas/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    true
  );
}

export function getAreaDependencies(
  id: string,
  signal?: AbortSignal
) {
  return apiRequest<{
    success: boolean;
    data: import("./area.types").AreaDependencies;
  }>(
    `/api/areas/${encodeURIComponent(id)}/dependencies`,
    { signal },
    true
  );
}
