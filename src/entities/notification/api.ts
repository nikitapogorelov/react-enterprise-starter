import { apiClient } from "@/shared/api";
import { notificationSchema, notificationsSchema } from "@/shared/types";

export const notificationKeys = { all: ["notifications"] as const };
export const getNotifications = (signal?: AbortSignal) =>
  apiClient.request({ path: "/notifications", signal }, notificationsSchema);
export const markNotificationRead = (id: string) =>
  apiClient.request(
    { path: `/notifications/${id}`, method: "PATCH", body: { read: true } },
    notificationSchema,
  );
