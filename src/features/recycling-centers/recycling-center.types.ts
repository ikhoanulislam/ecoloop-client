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
