import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { ThemeEffect } from "@/features/theme";
import { AnalyticsProviderRoot } from "@/shared/analytics";
import { FeatureFlagProviderRoot } from "@/shared/feature-flags";
import { queryClient } from "@/shared/lib";
import { MonitoringProviderRoot } from "@/shared/monitoring";
import { ToastProvider } from "@/shared/ui";
import { ErrorBoundary } from "./error-boundary";
import { analytics, featureFlags, monitoring } from "./platform";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary monitoring={monitoring}>
      <MonitoringProviderRoot provider={monitoring}>
        <AnalyticsProviderRoot provider={analytics}>
          <FeatureFlagProviderRoot provider={featureFlags}>
            <QueryClientProvider client={queryClient}>
              <ToastProvider>
                <ThemeEffect />
                {children}
              </ToastProvider>
            </QueryClientProvider>
          </FeatureFlagProviderRoot>
        </AnalyticsProviderRoot>
      </MonitoringProviderRoot>
    </ErrorBoundary>
  );
}
