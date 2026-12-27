export interface PickupItem {
  categoryId: string;
  estimatedWeight: number;
  description?: string;
}

export interface PickupDraft {
  items: PickupItem[];
  areaId: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  description: string;
}

export interface ServiceArea {
  id: string;
  name: string;
  active: boolean;
}

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED";

export type ProcessingStatus =
  | "PENDING"
  | "PROCESSED";

