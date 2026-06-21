import { ConsoleAnalytics, MockAmplitudeProvider, MockPostHogProvider } from "@/shared/analytics";
import { env } from "@/shared/config/env";
import { LocalFeatureFlagProvider, MockLaunchDarklyProvider } from "@/shared/feature-flags";
import { ConsoleMonitoring, MockSentryProvider } from "@/shared/monitoring";

export const analytics =
  env.VITE_ANALYTICS_PROVIDER === "amplitude"
    ? new MockAmplitudeProvider()
    : env.VITE_ANALYTICS_PROVIDER === "posthog"
      ? new MockPostHogProvider()
      : new ConsoleAnalytics();

export const monitoring =
  env.VITE_MONITORING_PROVIDER === "sentry" ? new MockSentryProvider() : new ConsoleMonitoring();

export const featureFlags =
  env.VITE_FEATURE_FLAG_PROVIDER === "launchdarkly"
    ? new MockLaunchDarklyProvider()
    : new LocalFeatureFlagProvider();
