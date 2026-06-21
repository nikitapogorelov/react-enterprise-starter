import { apiClient } from "@/shared/api";
import { dashboardSchema } from "@/shared/types";

export const dashboardKeys = { all: ["dashboard"] as const };
export const getDashboard = (signal?: AbortSignal) =>
  apiClient.request({ path: "/dashboard", signal }, dashboardSchema);
