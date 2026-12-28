import type {
  RequestStatus,
  PaymentStatus,
} from "@/features/requests/request.types";

export interface AnalyticsResponse<T> {
  success: boolean;
  data: T;
}

export interface StatusDistribution {
  status: RequestStatus;
  count: number;
}

export interface MaterialDistribution {
  categoryId: string;
  categoryName: string;
  weight: number;
}

export interface RecentAnalyticsRequest {
  _id: string;
  requestNumber: string;
  customerName: string;
  areaName: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface AdminAnalyticsSummary {
  totalRequests: number;
  totalCollectedWeight: number;

  currency: "bdt";
  totalRevenueMinor: number;
  paidRequests: number;

  processedRequests: number;
  processedWeight: number;
  totalRecycled: number;
  totalReused: number;
  totalDisposed: number;
  recoveryRate: number | null;

  statusDistribution: StatusDistribution[];
  materialDistribution: MaterialDistribution[];
  recentRequests: RecentAnalyticsRequest[];
}

export interface MonthlyAnalyticsItem {
  month: string;
  label: string;
  collectedWeight: number;
  collectedRequests: number;
  revenueMinor: number;
  paidRequests: number;
}

export interface MonthlyAnalytics {
  currency: "bdt";
  timezone: string;

  period: {
    start: string;
    endExclusive: string;
  };

  months: MonthlyAnalyticsItem[];
}

export interface AreaAnalyticsItem {
  areaId: string;
  areaName: string;
  city: string;

  totalRequests: number;
  collectedRequests: number;
  collectedWeight: number;
  completedRequests: number;
  cancelledRequests: number;

  revenueMinor: number;
  paidRequests: number;
  completionRate: number | null;
}

export interface AreaAnalytics {
  currency: "bdt";
  period: "all-time";
  totalAreas: number;
  totalCollectedWeight: number;
  totalRevenueMinor: number;
  areas: AreaAnalyticsItem[];
}

export interface RecoveryMetrics {
  processedRequests: number;
  totalCollected: number;
  totalRecycled: number;
  totalReused: number;
  totalDisposed: number;
  recoveredWeight: number;
  recoveryRate: number | null;
}

export interface FacilityAnalytics
  extends RecoveryMetrics {

  centerId: string;
  centerName: string;
  city: string;
  active: boolean;
  archived: boolean;
}

export interface CenterAnalytics
  extends RecoveryMetrics {

  period: "all-time";

  totalCenters: number;
  activeCenters: number;
  inactiveCenters: number;
  historicalCenters: number;

  facilities: FacilityAnalytics[];
  unassigned: RecoveryMetrics;
}

export interface AdminAnalyticsData {
  summary: AdminAnalyticsSummary;
  monthly: MonthlyAnalytics;
  areas: AreaAnalytics;
  centers: CenterAnalytics;
}
