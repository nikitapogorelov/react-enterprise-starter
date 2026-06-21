import { z } from "zod";
import { apiClient } from "@/shared/api";
import { organizationSchema } from "@/shared/types";

export const organizationKeys = { all: ["organizations"] as const };
export const getOrganizations = (signal?: AbortSignal) =>
  apiClient.request({ path: "/organizations", signal }, z.array(organizationSchema));
