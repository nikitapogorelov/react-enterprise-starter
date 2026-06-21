import { queryClient } from "./query-client";

describe("query client policy", () => {
  it("retries one ordinary failure but not cancellations or repeated failures", () => {
    const retry = queryClient.getDefaultOptions().queries?.retry;
    expect(typeof retry).toBe("function");
    if (typeof retry !== "function") throw new Error("Retry policy is not configured");
    expect(retry(0, new Error("temporary"))).toBe(true);
    expect(retry(1, new Error("repeated"))).toBe(false);
    expect(retry(0, new DOMException("cancelled", "AbortError"))).toBe(false);
  });
});
