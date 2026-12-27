import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest, getAccessToken, refreshSession, setAccessToken, setSessionExpiredHandler } from "./client";
import { ApiError } from "./errors";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  setAccessToken(null);
  setSessionExpiredHandler(null);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("apiRequest", () => {
  it("sends the bearer token and parses JSON", async () => {
    setAccessToken("abc");
    fetchMock.mockResolvedValueOnce(json({ id: 1 }));

    const result = await apiRequest<{ id: number }>("/api/users/me");

    expect(result).toEqual({ id: 1 });
    const [, init] = fetchMock.mock.calls[0];
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer abc");
  });

  it("builds a query string and skips empty values", async () => {
    fetchMock.mockResolvedValueOnce(json({}));

    await apiRequest("/api/exercises", { query: { page: 0, size: 20, sort: "", q: undefined } });

    expect(fetchMock.mock.calls[0][0]).toBe("/api/exercises?page=0&size=20");
  });

  it("returns undefined for 204 responses", async () => {
    setAccessToken("abc");
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(apiRequest("/api/exercises/1", { method: "DELETE" })).resolves.toBeUndefined();
  });

  it("throws an ApiError carrying the problem details", async () => {
    setAccessToken("abc");
    fetchMock.mockResolvedValueOnce(
      json({ status: 400, detail: "Request validation failed", errors: { name: "must not be blank" } }, 400),
    );

    const error = await apiRequest("/api/exercises", { method: "POST", body: {} }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(400);
    expect((error as ApiError).fieldErrors).toEqual({ name: "must not be blank" });
  });

  it("refreshes the token on 401 and retries the request once", async () => {
    setAccessToken("expired");
    fetchMock
      .mockResolvedValueOnce(json({ detail: "Authentication required" }, 401))
      .mockResolvedValueOnce(json({ accessToken: "fresh", tokenType: "Bearer", expiresIn: 900 }))
      .mockResolvedValueOnce(json({ id: 7 }));

    const result = await apiRequest<{ id: number }>("/api/users/me");

    expect(result).toEqual({ id: 7 });
    expect(getAccessToken()).toBe("fresh");
    expect(fetchMock.mock.calls[1][0]).toBe("/api/auth/refresh");
    const retryHeaders = fetchMock.mock.calls[2][1]?.headers as Record<string, string>;
    expect(retryHeaders.Authorization).toBe("Bearer fresh");
  });

  it("signals session expiry when the refresh fails", async () => {
    const expired = vi.fn();
    setSessionExpiredHandler(expired);
    setAccessToken("expired");
    fetchMock
      .mockResolvedValueOnce(json({ detail: "Authentication required" }, 401))
      .mockResolvedValueOnce(json({ detail: "Invalid refresh token" }, 401));

    await expect(apiRequest("/api/users/me")).rejects.toMatchObject({ status: 401 });

    expect(expired).toHaveBeenCalledOnce();
    expect(getAccessToken()).toBeNull();
  });

  it("does not try to refresh for public auth endpoints", async () => {
    fetchMock.mockResolvedValueOnce(json({ detail: "Invalid credentials" }, 401));

    await expect(
      apiRequest("/api/auth/login", { method: "POST", body: {}, auth: false }),
    ).rejects.toMatchObject({ status: 401 });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("refreshSession", () => {
  it("shares one request between concurrent callers", async () => {
    fetchMock.mockResolvedValue(json({ accessToken: "fresh", tokenType: "Bearer", expiresIn: 900 }));

    const [a, b] = await Promise.all([refreshSession(), refreshSession()]);

    expect(a).toBe("fresh");
    expect(b).toBe("fresh");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns null when there is no valid refresh cookie", async () => {
    fetchMock.mockResolvedValueOnce(json({ detail: "Missing refresh token" }, 401));

    await expect(refreshSession()).resolves.toBeNull();
  });
});
