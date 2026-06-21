/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_MODE?: "mock" | "remote";
  readonly VITE_ROUTER_MODE?: "browser" | "hash";
  readonly VITE_FEATURE_FLAG_PROVIDER?: "local" | "launchdarkly";
  readonly VITE_ANALYTICS_PROVIDER?: "console" | "amplitude" | "posthog";
  readonly VITE_MONITORING_PROVIDER?: "console" | "sentry";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
