import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import type { ZodType } from "zod";
import { env } from "@/shared/config/env";
import { refreshResponseSchema } from "@/shared/types";
import { ApiError, type HttpClient, type RequestOptions } from "./http-client";
import { tokenStore } from "./token-store";

const sleep = (milliseconds: number) =>
  new Promise<void>((resolve) => globalThis.setTimeout(resolve, milliseconds));

export function parseRetryAfter(value: unknown, now = Date.now()) {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - now);
}

export function mapApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as { message?: string; code?: string } | undefined;
    const retryable = status === undefined || status === 429 || status >= 500;
    const retryAfterMs = parseRetryAfter(error.response?.headers["retry-after"]);
    return new ApiError(
      data?.message ?? (status === undefined ? "Network request failed" : "Request failed"),
      status,
      data?.code ?? (status === undefined ? "NETWORK_ERROR" : `HTTP_${String(status)}`),
      retryable,
      retryAfterMs,
    );
  }
  return new ApiError("An unexpected error occurred", undefined, "UNKNOWN_ERROR", false);
}

export class AxiosHttpClient implements HttpClient {
  private readonly client: AxiosInstance;
  private readonly refreshClient: AxiosInstance;
  private refreshPromise: Promise<void> | null = null;

  constructor(baseURL = env.VITE_API_BASE_URL) {
    this.client = axios.create({ baseURL, timeout: 10_000 });
    this.refreshClient = axios.create({ baseURL, timeout: 10_000 });
    this.client.interceptors.request.use((config) => {
      const accessToken = tokenStore.getAccessToken();
      if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
      return config;
    });
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => Promise.reject(mapApiError(error)),
    );
  }

  async request<T>(options: RequestOptions, schema: ZodType<T>): Promise<T> {
    try {
      const data = await this.executeWithRetry<T>(options);
      return schema.parse(data);
    } catch (error) {
      const apiError = mapApiError(error);
      if (apiError.status === 401 && !options.skipAuth && tokenStore.getRefreshToken()) {
        await this.refreshSession();
        const data = await this.executeWithRetry<T>({ ...options, skipAuth: true });
        return schema.parse(data);
      }
      throw apiError;
    }
  }

  private async executeWithRetry<T>(options: RequestOptions): Promise<T> {
    const method = options.method ?? "GET";
    const canRetry = method === "GET";
    let attempt = 0;
    while (true) {
      try {
        const config: AxiosRequestConfig = {
          url: options.path,
          method,
        };
        if (options.body !== undefined) config.data = options.body;
        if (options.params) config.params = options.params;
        if (options.signal) config.signal = options.signal;
        const response = await this.client.request<T>(config);
        return response.data;
      } catch (error) {
        const apiError = mapApiError(error);
        attempt += 1;
        if (!canRetry || !apiError.retryable || attempt >= 3 || options.signal?.aborted)
          throw apiError;
        const jitter = Math.floor(Math.random() * 100);
        await sleep(apiError.retryAfterMs ?? 250 * 2 ** (attempt - 1) + jitter);
      }
    }
  }

  private refreshSession() {
    if (!this.refreshPromise) {
      this.refreshPromise = this.performRefresh().finally(() => {
        this.refreshPromise = null;
      });
    }
    return this.refreshPromise;
  }

  private async performRefresh() {
    try {
      const response = await this.refreshClient.post("/auth/refresh", {
        refreshToken: tokenStore.getRefreshToken(),
      });
      const session = refreshResponseSchema.parse(response.data);
      tokenStore.setSession(session.accessToken, session.refreshToken);
    } catch (error) {
      tokenStore.clear();
      throw mapApiError(error);
    }
  }
}
