import { apiRequest } from "@/lib/api-client";

import type {
  WasteRequest,
  RequestStatus
} from "./request.types";

export type OperatorSummary = {

  totalAssigned: number;
  pendingSchedule: number;
  scheduled: number;
  collected: number;
  awaitingPayment: number;
  readyForRecycling: number;
  completed: number;
  totalWeight: number;
  processedRequests: number;

  statusDistribution: {
    _id: RequestStatus;
    count: number;
  }[];

  materialDistribution: {
    _id: string;
    name: string;
    weight: number;
  }[];

  recentRequests: Pick<
    WasteRequest,
    | "_id"
    | "requestNumber"
    | "customerName"
    | "areaName"
    | "city"
    | "status"
    | "estimatedFee"
    | "finalFee"
    | "scheduledDate"
    | "createdAt"
  >[];

};

export async function getOperatorSummary() {

  const result = await apiRequest<{
    success: boolean;
    data: OperatorSummary;
  }>(
    "/api/operator/requests/summary",
    {},
    true
  );

  return result.data;
}
