import { createContext, useContext, type ReactNode } from "react";

type Context = Record<string, string | number | boolean | null>;
export interface PerformanceEvent {
  name: string;
  value: number;
  rating?: string;
}
export interface MonitoringProvider {
  captureError(error: unknown, context?: Context): void;
  captureEvent(name: string, context?: Context): void;
  capturePerformance(event: PerformanceEvent): void;
}

class BaseMonitoring implements MonitoringProvider {
  constructor(private readonly vendor: string) {}
  captureError(error: unknown, context?: Context) {
    this.write("error", {
      message: error instanceof Error ? error.message : "Unknown error",
      ...context,
    });
  }
  captureEvent(name: string, context?: Context) {
    this.write("event", { name, ...context });
  }
  capturePerformance(event: PerformanceEvent) {
    this.write("performance", {
      name: event.name,
      value: event.value,
      rating: event.rating ?? null,
    });
  }
  private write(type: string, payload: Context) {
    if (import.meta.env.DEV) console.info(`[monitoring:${this.vendor}] ${type}`, payload);
  }
}

export class ConsoleMonitoring extends BaseMonitoring {
  constructor() {
    super("console");
  }
}
export class MockSentryProvider extends BaseMonitoring {
  constructor() {
    super("sentry");
  }
}

const MonitoringContext = createContext<MonitoringProvider | null>(null);
export function MonitoringProviderRoot({
  provider,
  children,
}: {
  provider: MonitoringProvider;
  children: ReactNode;
}) {
  return <MonitoringContext.Provider value={provider}>{children}</MonitoringContext.Provider>;
}
export function useMonitoring() {
  const context = useContext(MonitoringContext);
  if (!context) throw new Error("useMonitoring must be used inside MonitoringProviderRoot");
  return context;
}
