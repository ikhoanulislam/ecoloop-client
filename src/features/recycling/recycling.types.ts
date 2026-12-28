import type {
  WasteRequest,
} from "@/features/requests/request.types";

export interface RecyclingMaterialInput {
  categoryId: string;
  recycledWeight: number;
  reusedWeight: number;
  disposedWeight: number;
}

export interface ProcessRecyclingInput {
  materials: RecyclingMaterialInput[];
  centerId?: string;
  notes?: string;
}

export interface RecyclingMaterial
  extends RecyclingMaterialInput {
  categoryName: string;
  collectedWeight: number;
}

export interface RecyclingRecord {
  _id: string;
  requestId: string;
  requestNumber: string;
  operatorId: string;
  customerId: string;

  centerId: string | null;
  centerName: string;

  materials: RecyclingMaterial[];

  totalCollected: number;
  totalRecycled: number;
  totalReused: number;
  totalDisposed: number;

  recoveryRate: number;
  notes: string;

  processedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessRecyclingResponse {
  success: boolean;
  message?: string;
  data: {
    request: WasteRequest;
    recycling: RecyclingRecord;
  };
}

export interface RecyclingRecordResponse {
  success: boolean;
  data: RecyclingRecord;
}
