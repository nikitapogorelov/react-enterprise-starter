import { AxiosError } from "axios";
import { HttpResponse, http } from "msw";
import { z } from "zod";
import { server } from "@/test/setup";
import { AxiosHttpClient, mapApiError, parseRetryAfter } from "./axios-client";
import { tokenStore } from "./token-store";

describe("AxiosHttpClient", () => {
  it("normalizes axios and unknown errors", () => {
    const error = new AxiosError("No connection", "ERR_NETWORK");
    expect(mapApiError(error)).toMatchObject({ code: "NETWORK_ERROR", retryable: true });
    expect(mapApiError(new Error("bad"))).toMatchObject({
      code: "UNKNOWN_ERROR",
      retryable: false,
    });
  });

  it("parses Retry-After seconds and HTTP dates", () => {
    expect(parseRetryAfter("2", 0)).toBe(2000);
    expect(parseRetryAfter("Thu, 01 Jan 1970 00:00:03 GMT", 1000)).toBe(2000);
    expect(parseRetryAfter("invalid", 0)).toBeUndefined();
    expect(parseRetryAfter(undefined, 0)).toBeUndefined();
  });

  it("retries idempotent transient failures and validates responses", async () => {
    let attempts = 0;
    server.use(
      http.get("/api/retry", () => {
        attempts += 1;
        return attempts < 2
          ? HttpResponse.json({}, { status: 503 })
          : HttpResponse.json({ ok: true });
      }),
    );
    const client = new AxiosHttpClient("/api");
    await expect(
      client.request({ path: "/retry" }, z.object({ ok: z.boolean() })),
    ).resolves.toEqual({ ok: true });
    expect(attempts).toBe(2);
  });

  it("does not retry mutations", async () => {
    let attempts = 0;
    server.use(
      http.post("/api/fail", () => {
        attempts += 1;
        return HttpResponse.json({}, { status: 503 });
      }),
    );
    const client = new AxiosHttpClient("/api");
    await expect(
      client.request({ path: "/fail", method: "POST" }, z.unknown()),
    ).rejects.toMatchObject({ status: 503 });
    expect(attempts).toBe(1);
  });

  it("refreshes an expired session once and replays the request", async () => {
    let securedCalls = 0;
    tokenStore.setSession("expired", "refresh-test");
    server.use(
      http.get("/api/secured", ({ request }) => {
        securedCalls += 1;
        return request.headers.get("authorization") === "Bearer refreshed"
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({}, { status: 401 });
      }),
      http.post("/api/auth/refresh", () =>
        HttpResponse.json({ accessToken: "refreshed", refreshToken: "refresh-next" }),
      ),
    );
    const client = new AxiosHttpClient("/api");
    await expect(
      client.request({ path: "/secured" }, z.object({ ok: z.boolean() })),
    ).resolves.toEqual({ ok: true });
    expect(securedCalls).toBe(2);
  });
});
