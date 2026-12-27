import { apiRequest } from "@/lib/api-client";

import type {
  RequestQuery,
  RequestResponse,
  RequestListResponse
} from "./request.types";

const base = "/api/admin/requests";

export async function getAdminRequests(
  query: RequestQuery = {}
): Promise<RequestListResponse> {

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

  const search = params.toString();

  return apiRequest<RequestListResponse>(
    search ? `${base}?${search}` : base,
    {},
    true
  );
}

export async function getAdminRequest(
  id: string
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}`,
    {},
    true
  );
}

export async function approveRequest(
  id: string,
  operatorId: string,
  note = ""
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}/approve`,
    {
      method: "PATCH",
      body: JSON.stringify({
        operatorId,
        note
      })
    },
    true
  );
}

export async function rejectRequest(
  id: string,
  reason: string
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify({ reason })
    },
    true
  );
}

export async function reassignRequest(
  id: string,
  operatorId: string,
  reason: string
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}/reassign`,
    {
      method: "PATCH",
      body: JSON.stringify({
        operatorId,
        reason
      })
    },
    true
  );
}
