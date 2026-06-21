import { createContext, useContext, type ReactNode } from "react";

type Properties = Record<string, string | number | boolean | null>;

export interface AnalyticsProvider {
  identify(userId: string, traits?: Properties): void;
  page(name: string, properties?: Properties): void;
  track(event: string, properties?: Properties): void;
  reset(): void;
}

const redact = (properties?: Properties) =>
  Object.fromEntries(
    Object.entries(properties ?? {}).map(([key, value]) => [
      key,
      /token|password|email/i.test(key) ? "[redacted]" : value,
    ]),
  );

class BaseAnalytics implements AnalyticsProvider {
  constructor(private readonly vendor: string) {}
  identify(userId: string, traits?: Properties) {
    this.write("identify", { userId, ...redact(traits) });
  }
  page(name: string, properties?: Properties) {
    this.write("page", { name, ...redact(properties) });
  }
  track(event: string, properties?: Properties) {
    this.write("track", { event, ...redact(properties) });
  }
  reset() {
    this.write("reset", {});
  }
  protected write(action: string, payload: Properties) {
    if (import.meta.env.DEV) console.info(`[analytics:${this.vendor}] ${action}`, payload);
  }
}

export class ConsoleAnalytics extends BaseAnalytics {
  constructor() {
    super("console");
  }
}
export class MockAmplitudeProvider extends BaseAnalytics {
  constructor() {
    super("amplitude");
  }
}
export class MockPostHogProvider extends BaseAnalytics {
  constructor() {
    super("posthog");
  }
}

const AnalyticsContext = createContext<AnalyticsProvider | null>(null);
export function AnalyticsProviderRoot({
  provider,
  children,
}: {
  provider: AnalyticsProvider;
  children: ReactNode;
}) {
  return <AnalyticsContext.Provider value={provider}>{children}</AnalyticsContext.Provider>;
}
export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (!context) throw new Error("useAnalytics must be used inside AnalyticsProviderRoot");
  return context;
}
