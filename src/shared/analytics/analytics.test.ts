import { ConsoleAnalytics, MockAmplitudeProvider, MockPostHogProvider } from "./index";

describe("analytics providers", () => {
  it.each([new ConsoleAnalytics(), new MockAmplitudeProvider(), new MockPostHogProvider()])(
    "supports the complete provider lifecycle",
    (provider) => {
      expect(() => {
        provider.identify("user-1", { email: "secret@example.com" });
        provider.page("Dashboard");
        provider.track("saved", { token: "secret" });
        provider.reset();
      }).not.toThrow();
    },
  );
});
