import { apiRequest } from "@/lib/api-client";

import type {

  AppNotification,
  NotificationQuery,
  NotificationListResponse,
  NotificationResponse,

} from "./notification.types";

const BASE = "/api/notifications";

export function getNotifications(

  query: NotificationQuery = {},

  signal?: AbortSignal

) {

  const params = new URLSearchParams({

    page: String(query.page ?? 1),

    limit: String(query.limit ?? 20),

    status: query.status ?? "all",

  });

  return apiRequest<NotificationListResponse>(

    `${BASE}?${params.toString()}`,

    {
      method: "GET",
      signal,
    },

    true

  );

}

export function getUnreadNotificationCount(

  signal?: AbortSignal

) {

  return apiRequest<NotificationResponse<{

    unreadCount: number;

  }>>(

    `${BASE}/unread-count`,

    {
      method: "GET",
      signal,
    },

    true

  );

}

export function markNotificationAsRead(

  id: string

) {

  return apiRequest<
    NotificationResponse<AppNotification>
  >(

    `${BASE}/${encodeURIComponent(id)}/read`,

    { method: "PATCH" },

    true

  );

}

export function markAllNotificationsAsRead() {

  return apiRequest<NotificationResponse<{

    modifiedCount: number;

  }>>(

    `${BASE}/read-all`,

    { method: "PATCH" },

    true

  );

}
