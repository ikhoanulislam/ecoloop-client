import { apiRequest } from "@/lib/api-client";

import type {
  CreateRequestInput,
  RequestQuery,
  RequestResponse,
  RequestListResponse
} from "./request.types";

export function createPickupRequest(
  input: CreateRequestInput
) {
  return apiRequest<RequestResponse>(
    "/api/requests",
    {
      method: "POST",
      body: JSON.stringify(input)
    },
    true
  );
}

export function getMyRequests(
  query: RequestQuery = {}
) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      params.set(key, String(value));
    }
  });

  const suffix = params.toString();

  return apiRequest<RequestListResponse>(
    `/api/requests${suffix ? `?${suffix}` : ""}`,
    {},
    true
  );
}

export function getMyRequest(id: string) {
  return apiRequest<RequestResponse>(
    `/api/requests/${encodeURIComponent(id)}`,
    {},
    true
  );
}

export function cancelMyRequest(
  id: string,
  reason = ""
) {
  return apiRequest<RequestResponse>(
    `/api/requests/${encodeURIComponent(id)}/cancel`,
    {
      method: "PATCH",
      body: JSON.stringify({ reason })
    },
    true
  );
}
