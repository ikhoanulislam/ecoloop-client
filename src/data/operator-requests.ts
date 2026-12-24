import { demoRequests } from "@/data/demo-requests";
import type { WasteRequest } from "@/types/request";

const preview =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_DASHBOARD_PREVIEW === "true";

const approvedRequest: WasteRequest = {
  id: "ECO-1005",
  customerId: "preview-customer",
  customerName: "Demo Customer",
  operatorName: "Demo Operator",
  items: [
    {
      categoryId: "plastic",
      categoryName: "Plastic Waste",
      estimatedWeight: 5,
      pricePerKg: 15,
    },
    {
      categoryId: "paper",
      categoryName: "Paper & Cardboard",
      estimatedWeight: 3,
      pricePerKg: 10,
    },
  ],
  areaName: "Central Service Area",
  address: "Example collection address",
  preferredDate: "2026-12-28",
  preferredTime: "09:00-12:00",
  estimatedFee: 105,
  status: "APPROVED",
  paymentStatus: "UNPAID",
  processingStatus: "PENDING",
  createdAt: "2026-12-23T09:00:00.000Z",
  updatedAt: "2026-12-24T09:00:00.000Z",
  history: [
    {
      status: "REQUESTED",
      timestamp: "2026-12-23T09:00:00.000Z",
    },
    {
      status: "APPROVED",
      timestamp: "2026-12-24T09:00:00.000Z",
    },
  ],
};

const paidRequest: WasteRequest = {
  ...approvedRequest,
  id: "ECO-1006",
  items: approvedRequest.items.map(item => ({
    ...item,
    actualWeight: item.estimatedWeight,
  })),
  status: "PAID",
  paymentStatus: "PAID",
  finalFee: 105,
  history: [
    ...approvedRequest.history,
    {
      status: "SCHEDULED",
      timestamp: "2026-12-24T10:00:00.000Z",
    },
    {
      status: "COLLECTED",
      timestamp: "2026-12-24T11:00:00.000Z",
    },
    {
      status: "AWAITING_PAYMENT",
      timestamp: "2026-12-24T11:00:00.000Z",
    },
    {
      status: "PAID",
      timestamp: "2026-12-24T12:00:00.000Z",
    },
  ],
};

export const operatorRequests: WasteRequest[] = preview
  ? [
      ...demoRequests.filter(
        request => request.operatorName === "Demo Operator"
      ),
      approvedRequest,
      paidRequest,
    ]
  : [];
