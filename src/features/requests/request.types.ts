export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED";

export type ProcessingStatus =
  | "PENDING"
  | "PROCESSED";

export interface RequestItemInput {
  imageUploadId?: string;
  categoryId: string;
  estimatedWeight: number;
  description?: string;
}

export interface CreateRequestInput {
  items: RequestItemInput[];
  areaId: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  description: string;
}

export interface RequestItem extends RequestItemInput {
  categoryName: string;
  pricePerKg: number;
  actualWeight?: number;
  image?: string;
}

export interface RequestHistory {
  status: RequestStatus;
  timestamp: string;
  actorId: string;
  note?: string;
}

export interface WasteRequest {
  _id: string;
  requestNumber: string;

  customerId: string;
  customerName: string;

  operatorId: string | null;
  operatorName?: string;

  items: RequestItem[];

  areaId: string;
  areaName: string;
  city: string;
  address: string;

  preferredDate: string;
  preferredTime: string;
  scheduledDate?: string;
  scheduledTime?: string;

  description?: string;
  image?: string;

  estimatedFee: number;
  finalFee?: number;

  status: RequestStatus;
  paymentStatus: PaymentStatus;
  processingStatus: ProcessingStatus;

  history: RequestHistory[];

  createdAt: string;
  updatedAt: string;
}

export interface RequestQuery {
  search?: string;
  page?: number;
  limit?: number;
  status?: RequestStatus | "all";
  sort?: "newest" | "oldest" | "fee-high" | "fee-low";
}

export interface RequestResponse {
  success: boolean;
  message?: string;
  data: WasteRequest;
}

export interface RequestListResponse {
  success: boolean;
  data: WasteRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

