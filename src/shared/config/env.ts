import { z } from "zod";

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().default("/api"),
  VITE_API_MODE: z.enum(["mock", "remote"]).default("mock"),
  VITE_ROUTER_MODE: z.enum(["browser", "hash"]).default("browser"),
  VITE_FEATURE_FLAG_PROVIDER: z.enum(["local", "launchdarkly"]).default("local"),
  VITE_ANALYTICS_PROVIDER: z.enum(["console", "amplitude", "posthog"]).default("console"),
  VITE_MONITORING_PROVIDER: z.enum(["console", "sentry"]).default("console"),
});

export const env = envSchema.parse(import.meta.env);
