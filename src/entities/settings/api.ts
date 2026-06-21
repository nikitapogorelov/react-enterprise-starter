import { apiClient } from "@/shared/api";
import { settingsSchema, type Settings } from "@/shared/types";

export const settingsKeys = { all: ["settings"] as const };
export const getSettings = (signal?: AbortSignal) =>
  apiClient.request({ path: "/settings", signal }, settingsSchema);
export const updateSettings = (settings: Settings) =>
  apiClient.request({ path: "/settings", method: "PATCH", body: settings }, settingsSchema);
