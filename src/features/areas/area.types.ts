export type ServiceArea = {
  _id: string;
  name: string;
  city: string;
  description: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AreaInput = {
  name: string;
  city: string;
  description: string;
  active: boolean;
};

export type AreaQuery = {
  search?: string;
  page?: number;
  limit?: number;
  status?: "all" | "active" | "inactive";
  sort?: "newest" | "name" | "city";
};

export type AreaListResponse = {
  success: boolean;
  data: ServiceArea[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type AreaDependencies = {
  areaId: string;
  areaName: string;
  city: string;
  active: boolean;
  totalRequests: number;
  completedRequests: number;
  cancelledRequests: number;
  rejectedRequests: number;
  outstandingRequests: number;
  hasHistoricalRecords: boolean;
  eligibleForPermanentDeletion: boolean;
  permanentDeletionEnabled: boolean;
  canPermanentlyDelete: boolean;
  recommendedAction: "deactivate" | "eligible-for-deletion";
};
