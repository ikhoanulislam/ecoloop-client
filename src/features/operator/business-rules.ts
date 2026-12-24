import type { WasteRequest } from "@/types/request";

export function canSchedule(request: WasteRequest) {
  return request.status === "APPROVED";
}

export function canCollect(request: WasteRequest) {
  return request.status === "SCHEDULED";
}

export function canProcess(request: WasteRequest) {
  return request.status === "PAID" &&
    request.paymentStatus === "PAID" &&
    request.processingStatus === "PENDING";
}

export function getEstimatedWeight(request: WasteRequest) {
  return request.items.reduce(
    (sum, item) => sum + item.estimatedWeight, 0
  );
}

export function getActualWeight(request: WasteRequest) {
  return request.items.reduce(
    (sum, item) => sum + (item.actualWeight ?? 0), 0
  );
}

export function calculateFinalFee(
  request: WasteRequest,
  weights: Record<string, number>
) {
  return Number(
    request.items.reduce(
      (sum, item) =>
        sum + (weights[item.categoryId] ?? 0) * item.pricePerKg,
      0
    ).toFixed(2)
  );
}
