import type { WasteRequest } from "@/types/request";
import type { RequestStatus } from "@/components/dashboard/status-badge";

export const requestLifecycle: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

const previewEnabled =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_DASHBOARD_PREVIEW === "true";

const seeds = [
  {
    id: "ECO-1001",
    categoryId: "plastic",
    categoryName: "Plastic Waste",
    weight: 8,
    price: 15,
    status: "COMPLETED",
    date: "2026-12-18"
  },
  {
    id: "ECO-1002",
    categoryId: "paper",
    categoryName: "Paper & Cardboard",
    weight: 5,
    price: 10,
    status: "SCHEDULED",
    date: "2026-12-20"
  },
  {
    id: "ECO-1003",
    categoryId: "metal",
    categoryName: "Metal Waste",
    weight: 12,
    price: 20,
    status: "AWAITING_PAYMENT",
    date: "2026-12-21"
  },
  {
    id: "ECO-1004",
    categoryId: "glass",
    categoryName: "Glass Waste",
    weight: 6,
    price: 12,
    status: "REQUESTED",
    date: "2026-12-23"
  },
] as const;

export const demoRequests: WasteRequest[] = previewEnabled
  ? seeds.map(seed => {
      const index = requestLifecycle.indexOf(seed.status);
      const collected = index >= 3;
      const paid = index >= 5;

      return {
        id: seed.id,
        customerId: "preview-customer",
        customerName: "Demo Customer",
        operatorName: index >= 1 ? "Demo Operator" : undefined,

        items: [{
          categoryId: seed.categoryId,
          categoryName: seed.categoryName,
          estimatedWeight: seed.weight,
          actualWeight: collected ? seed.weight : undefined,
          pricePerKg: seed.price,
        }],

        areaName: "Central Service Area",
        address: "Example pickup address",

        preferredDate: seed.date,
        preferredTime: "09:00-12:00",

        estimatedFee: seed.weight * seed.price,
        finalFee: collected ? seed.weight * seed.price : undefined,

        status: seed.status,
        paymentStatus: paid ? "PAID" : "UNPAID",
        processingStatus:
          seed.status === "COMPLETED" ? "PROCESSED" : "PENDING",

        createdAt: seed.date + "T09:00:00.000Z",
        updatedAt: seed.date + "T12:00:00.000Z",

        history: requestLifecycle.slice(0, index + 1).map(status => ({
          status,
          timestamp: seed.date + "T09:00:00.000Z",
          note: "Illustrative development record",
        })),
      };
    })
  : [];
