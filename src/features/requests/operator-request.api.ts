import { apiRequest } from "@/lib/api-client";

import type {
  RequestQuery,
  RequestResponse,
  RequestListResponse
} from "./request.types";

const base = "/api/operator/requests";

export type ScheduleInput = {
  scheduledDate: string;
  scheduledTime: string;
  note?: string;
};

export type CollectionInput = {
  items: {
    categoryId: string;
    actualWeight: number;
  }[];
  note?: string;
};

export async function getOperatorRequests(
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

export async function getOperatorRequest(
  id: string
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}`,
    {},
    true
  );
}

export async function schedulePickup(
  id: string,
  input: ScheduleInput
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}/schedule`,
    {
      method: "PATCH",
      body: JSON.stringify(input)
    },
    true
  );
}

export async function recordCollection(
  id: string,
  input: CollectionInput
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}/collect`,
    {
      method: "PATCH",
      body: JSON.stringify(input)
    },
    true
  );
}

export async function enableCustomerPayment(
  id: string,
  note = ""
): Promise<RequestResponse> {

  return apiRequest<RequestResponse>(
    `${base}/${encodeURIComponent(id)}/await-payment`,
    {
      method: "PATCH",
      body: JSON.stringify({ note })
    },
    true
  );
}
