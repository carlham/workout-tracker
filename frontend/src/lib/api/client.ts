import { ApiError, type ProblemDetail } from "./errors";
import type { TokenResponse } from "./types";

/**
 * Fetch wrapper for the backend API.
 *
 * The access token lives only in memory (never in localStorage), so scripts injected into the page
 * can't steal a long-lived credential. The refresh token is an HttpOnly cookie managed by the
 * browser. When a request gets a 401 the client refreshes once and retries.
 */

let accessToken: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;
let onSessionExpired: (() => void) | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

/** Called when the session can no longer be refreshed, so the UI can send the user to the login page. */
export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  query?: Query;
  /** Set to false for the public auth endpoints. */
  auth?: boolean;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Query): string {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

async function parseProblem(response: Response): Promise<ProblemDetail | null> {
  try {
    return (await response.json()) as ProblemDetail;
  } catch {
    return null;
  }
}

async function send(path: string, options: RequestOptions, token: string | null): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.auth !== false && token) headers.Authorization = `Bearer ${token}`;

  return fetch(buildUrl(path, options.query), {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });
}

async function doRefresh(): Promise<string | null> {
  const response = await fetch("/api/auth/refresh", { method: "POST", headers: { Accept: "application/json" } });
  if (!response.ok) return null;
  const tokens = (await response.json()) as TokenResponse;
  return tokens.accessToken;
}

/**
 * Exchanges the refresh cookie for a new access token.
 *
 * Refresh tokens rotate and work once; spending one twice makes the backend revoke every session
 * of the user. So concurrent callers share one request, and the Web Locks API (where available)
 * makes other tabs wait their turn and pick up the already-rotated cookie.
 */
export function refreshSession(): Promise<string | null> {
  refreshInFlight ??= (async () => {
    try {
      const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
      const token = locks ? await locks.request("workout-tracker-refresh", doRefresh) : await doRefresh();
      accessToken = token;
      return token;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(path, options, accessToken);

  if (response.status === 401 && options.auth !== false) {
    const token = await refreshSession();
    if (token) {
      response = await send(path, options, token);
    }
    if (!token || response.status === 401) {
      accessToken = null;
      onSessionExpired?.();
      throw new ApiError(401, await parseProblem(response));
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, await parseProblem(response));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, query?: Query, signal?: AbortSignal) => apiRequest<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown, options?: Pick<RequestOptions, "auth">) =>
    apiRequest<T>(path, { method: "POST", body, ...options }),
  put: <T>(path: string, body: unknown) => apiRequest<T>(path, { method: "PUT", body }),
  delete: (path: string) => apiRequest<void>(path, { method: "DELETE" }),
};
