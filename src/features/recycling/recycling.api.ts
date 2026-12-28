import { apiRequest } from "@/lib/api-client";

import type {
  ProcessRecyclingInput,
  ProcessRecyclingResponse,
  RecyclingRecordResponse,
} from "./recycling.types";

const BASE = "/api/operator/recycling";

export function processRecycling(
  requestId: string,
  input: ProcessRecyclingInput
) {
  return apiRequest<ProcessRecyclingResponse>(
    `${BASE}/${encodeURIComponent(requestId)}`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    true
  );
}

export function getRecyclingRecord(
  requestId: string
) {
  return apiRequest<RecyclingRecordResponse>(
    `${BASE}/${encodeURIComponent(requestId)}`,
    {},
    true
  );
}
