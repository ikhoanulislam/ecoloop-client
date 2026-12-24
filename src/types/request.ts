import type { RequestStatus } from "@/components/dashboard/status-badge";
import type { PaymentStatus, ProcessingStatus } from "@/types/pickup";

export interface RequestItem {
  categoryId: string;
  categoryName: string;
  estimatedWeight: number;
  actualWeight?: number;
  pricePerKg: number;
}

export interface RequestHistory {
  status: RequestStatus;
  timestamp: string;
  note?: string;
}

export interface WasteRequest {
  id: string;
  customerId: string;
  customerName: string;
  operatorName?: string;

  items: RequestItem[];

  areaName: string;
  address: string;

  preferredDate: string;
  preferredTime: string;
  scheduledDate?: string;

  description?: string;
  image?: string;

  estimatedFee: number;
  finalFee?: number;

  status: RequestStatus;
  paymentStatus: PaymentStatus;
  processingStatus: ProcessingStatus;

  createdAt: string;
  updatedAt: string;

  history: RequestHistory[];
}

export interface PaymentRecord {
  id: string;
  requestId: string;
  amount: number;
  status: PaymentStatus;
  transactionId?: string;
  createdAt: string;
}
