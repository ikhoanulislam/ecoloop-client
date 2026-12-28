import { apiRequest } from "@/lib/api-client";

import type {
  Operator,
  OperatorInput,
  OperatorQuery,
  OperatorListResponse
} from "./operator.types";

export function getOperators(query: OperatorQuery = {}) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  return apiRequest<OperatorListResponse>(
    `/api/operators?${params.toString()}`,
    {},
    true
  );
}

export function createOperator(input: OperatorInput) {
  return apiRequest<{ success: boolean; data: Operator }>(
    "/api/operators",
    {
      method: "POST",
      body: JSON.stringify(input)
    },
    true
  );
}

export function updateOperator(
  id: string,
  input: Partial<Pick<OperatorInput, "name" | "phone">>
) {
  return apiRequest<{ success: boolean; data: Operator }>(
    `/api/operators/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input)
    },
    true
  );
}

export function updateOperatorStatus(
  id: string,
  active: boolean
) {
  return apiRequest<{ success: boolean; data: Operator }>(
    `/api/operators/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ active })
    },
    true
  );
}

export function getOperatorWorkload(
  id: string,
  signal?: AbortSignal
) {

  return apiRequest<{
    success: boolean;
    data: import("./operator.types").OperatorWorkload;
  }>(
    `/api/operators/${encodeURIComponent(id)}/workload`,
    { signal },
    true
  );

}
