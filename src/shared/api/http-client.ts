import type { ZodType } from "zod";

export interface RequestOptions {
  path: string;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal | undefined;
  skipAuth?: boolean | undefined;
}

export interface HttpClient {
  request<T>(options: RequestOptions, schema: ZodType<T>): Promise<T>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | undefined,
    readonly code: string,
    readonly retryable: boolean,
    readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
