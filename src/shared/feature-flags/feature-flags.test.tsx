import { render, screen } from "@testing-library/react";
import {
  FeatureFlagProviderRoot,
  LocalFeatureFlagProvider,
  MockLaunchDarklyProvider,
  useFeatureFlag,
} from "./index";

function Flag() {
  return <span>{useFeatureFlag("billingExport") ? "enabled" : "disabled"}</span>;
}
describe("feature flags", () => {
  it("reads flags through the provider abstraction", () => {
    render(
      <FeatureFlagProviderRoot provider={new LocalFeatureFlagProvider()}>
        <Flag />
      </FeatureFlagProviderRoot>,
    );
    expect(screen.getByText("enabled")).toBeInTheDocument();
  });
  it("initializes and disposes the vendor mock", async () => {
    vi.useFakeTimers();
    const provider = new MockLaunchDarklyProvider();
    const promise = provider.initialize();
    vi.advanceTimersByTime(150);
    await promise;
    expect(provider.getValue("advancedOrganizationFilters")).toBe(true);
    provider.dispose();
    vi.useRealTimers();
  });
});
