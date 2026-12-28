export type NotificationType =

  | "REQUEST_CREATED"
  | "REQUEST_APPROVED"
  | "OPERATOR_ASSIGNED"
  | "REQUEST_REJECTED"
  | "REQUEST_CANCELLED"
  | "COLLECTION_SCHEDULED"
  | "WASTE_COLLECTED"
  | "PAYMENT_REQUIRED"
  | "PAYMENT_VERIFIED"
  | "RECYCLING_COMPLETED"
  | "SYSTEM";

export type NotificationPriority =
  "normal" | "high";

export type NotificationFilter =
  "all" | "unread" | "read";

export interface AppNotification {

  _id: string;

  type: NotificationType;

  title: string;

  message: string;

  priority: NotificationPriority;

  requestId: string | null;

  readAt: string | null;

  createdAt: string;

  updatedAt: string;

}

export interface NotificationQuery {

  page?: number;

  limit?: number;

  status?: NotificationFilter;

}

export interface NotificationPagination {

  page: number;

  limit: number;

  total: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;

}

export interface NotificationListResponse {

  success: boolean;

  data: AppNotification[];

  unreadCount: number;

  pagination: NotificationPagination;

}

export interface NotificationResponse<T> {

  success: boolean;

  message?: string;

  data: T;

}
