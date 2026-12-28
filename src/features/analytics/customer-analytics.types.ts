import type {
  RequestStatus,
  PaymentStatus,
} from "@/features/requests/request.types";

export interface CustomerAnalyticsResponse<T> {
  success: boolean;
  data: T;
}

export interface CustomerStatusDistribution {
  status: RequestStatus;
  count: number;
}

export interface CustomerMaterialDistribution {
  categoryId: string;
  categoryName: string;
  weight: number;
}

export interface CustomerRecentRequest {
  _id: string;
  requestNumber: string;
  areaName: string;

  status: RequestStatus;
  paymentStatus: PaymentStatus;

  estimatedFee: number;
  finalFee?: number | null;

  createdAt: string;
  preferredDate: string;
  scheduledDate?: string | null;
}

export interface CustomerAnalyticsSummary {

  totalRequests: number;
  activeRequests: number;
  completedRequests: number;

  collectedRequests: number;
  totalCollectedWeight: number;

  currency: "bdt";

  totalPaidMinor: number;
  paidRequests: number;
  outstandingFeeMinor: number;

  processedRequests: number;
  processedWeight: number;

  totalRecycled: number;
  totalReused: number;
  totalDisposed: number;

  recoveredWeight: number;
  recoveryRate: number | null;

  statusDistribution:
    CustomerStatusDistribution[];

  materialDistribution:
    CustomerMaterialDistribution[];

  recentRequests:
    CustomerRecentRequest[];
}

export interface CustomerMonthlyAnalyticsItem {

  month: string;
  label: string;

  collectedWeight: number;
  collectedRequests: number;

  paidAmountMinor: number;
  paidRequests: number;
}

export interface CustomerMonthlyAnalytics {

  currency: "bdt";
  timezone: string;

  period: {
    start: string;
    endExclusive: string;
  };

  months: CustomerMonthlyAnalyticsItem[];
}

export interface CustomerAnalyticsData {

  summary: CustomerAnalyticsSummary;

  monthly: CustomerMonthlyAnalytics;
}
