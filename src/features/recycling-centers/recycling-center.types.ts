export interface RecyclingCenter {
  _id: string;
  name: string;
  city: string;
  address: string;
  contact?: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecyclingCenterInput {
  name: string;
  city: string;
  address: string;
  contact?: string;
  description?: string;
  active?: boolean;
}

export interface RecyclingCenterQuery {
  search?: string;
  status?: "all" | "active" | "inactive";
  page?: number;
  limit?: number;
}

export interface RecyclingCenterResponse {
  success: boolean;
  message?: string;
  data: RecyclingCenter;
}

export interface RecyclingCenterListResponse {
  success: boolean;
  data: RecyclingCenter[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type ActiveRecyclingCenter = Pick<
  RecyclingCenter,
  "_id" | "name" | "city" | "address" | "contact"
>;

export interface ActiveRecyclingCenterResponse {
  success: boolean;
  data: ActiveRecyclingCenter[];
}

export interface CenterPerformance {
  centerId: string;
  centerName: string;
  city: string;
  active: boolean;
  processedRequests: number;
  totalCollected: number;
  totalRecycled: number;
  totalReused: number;
  totalDisposed: number;
  totalRecovered: number;
  recoveryRate: number;
  lastProcessedAt: string | null;
  hasHistoricalRecords: boolean;
  eligibleForPermanentDeletion: boolean;
  permanentDeletionEnabled: boolean;
  canPermanentlyDelete: boolean;
}
