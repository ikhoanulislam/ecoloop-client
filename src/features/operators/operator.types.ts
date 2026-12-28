export type Operator = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "operator";
  active?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OperatorInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

export type OperatorQuery = {
  search?: string;
  page?: number;
  limit?: number;
  status?: "all" | "active" | "inactive";
  sort?: "newest" | "oldest" | "name";
};

export type OperatorListResponse = {
  success: boolean;
  data: Operator[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type OperatorWorkload = {
  totalAssigned: number;
  outstandingAssignments: number;
  completedRequests: number;
  pendingRecycling: number;
  recyclingRecords: number;
  hasHistoricalRecords: boolean;
  canDeactivate: boolean;
};
