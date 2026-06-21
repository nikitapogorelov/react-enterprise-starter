import { ConsoleMonitoring, MockSentryProvider } from "./index";

describe("monitoring providers", () => {
  it.each([new ConsoleMonitoring(), new MockSentryProvider()])(
    "captures errors, events, and performance",
    (provider) => {
      expect(() => {
        provider.captureError(new Error("test"), { source: "unit" });
        provider.captureEvent("ready");
        provider.capturePerformance({ name: "LCP", value: 123, rating: "good" });
      }).not.toThrow();
    },
  );
});
