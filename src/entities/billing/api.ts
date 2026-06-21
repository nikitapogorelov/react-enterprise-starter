import { apiClient } from "@/shared/api";
import { billingSchema } from "@/shared/types";

export const billingKeys = { all: ["billing"] as const };
export const getBilling = (signal?: AbortSignal) =>
  apiClient.request({ path: "/billing", signal }, billingSchema);
