import { ApiError } from "./apiError";

const DEFAULT_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 15000);
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "/api";

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions {
  params?: QueryParams;
  headers?: Record<string, string>;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Skip attaching the Authorization header for public endpoints. */
  skipAuth?: boolean;
}

type TokenProvider = () => string | null;

let getAuthToken: TokenProvider = () => null;

/** Registers where the client should read the current auth token from. */
export function configureAuthTokenProvider(provider: TokenProvider): void {
  getAuthToken = provider;
}

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(path.replace(/^\//, ""), BASE_URL.endsWith("/") ? BASE_URL : `${BASE_URL}/`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function parseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  const text = await response.text();
  return text.length > 0 ? text : null;
}

async function request<TResponse>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  options: RequestOptions = {}
): Promise<TResponse> {
  const { params, headers = {}, timeoutMs = DEFAULT_TIMEOUT_MS, signal, skipAuth = false } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  const token = skipAuth ? null : getAuthToken();

  try {
    const response = await fetch(buildUrl(path, params), {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const payload = await parseBody(response);

    if (!response.ok) {
      const message =
        (payload as { message?: string } | null)?.message ?? `Request failed with status ${response.status}`;
      throw new ApiError({
        status: response.status,
        message,
        code: (payload as { code?: string } | null)?.code,
        details: payload,
      });
    }

    return payload as TResponse;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError({
        status: 0,
        message: "Request timed out. Check your connection.",
        code: "TIMEOUT",
      });
    }

    throw new ApiError({
      status: 0,
      message: "Network error — Bharat Earth could not reach the platform services.",
      code: "NETWORK_ERROR",
      details: error,
    });
  } finally {
    clearTimeout(timeout);
  }
}

export const apiClient = {
  get: <TResponse>(path: string, options?: RequestOptions) =>
    request<TResponse>("GET", path, undefined, options),
  post: <TResponse, TBody = unknown>(path: string, body?: TBody, options?: RequestOptions) =>
    request<TResponse>("POST", path, body, options),
  put: <TResponse, TBody = unknown>(path: string, body?: TBody, options?: RequestOptions) =>
    request<TResponse>("PUT", path, body, options),
  patch: <TResponse, TBody = unknown>(path: string, body?: TBody, options?: RequestOptions) =>
    request<TResponse>("PATCH", path, body, options),
  delete: <TResponse>(path: string, options?: RequestOptions) =>
    request<TResponse>("DELETE", path, undefined, options),
};
