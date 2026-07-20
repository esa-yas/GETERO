import { clearAuthStorage, getAccessToken, getRefreshToken, setTokens } from "@/lib/auth";
import type { AuthTokens } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    clearAuthStorage();
    return null;
  }

  const tokens = (await res.json()) as AuthTokens;
  setTokens(tokens);
  return tokens.accessToken;
}

export async function api<T = unknown>(
  path: string,
  { body, auth = true, headers, ...init }: RequestOptions = {},
): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getAccessToken();
    if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let res = await fetch(url, {
    ...init,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 401 && auth) {
    const nextToken = await refreshAccessToken();
    if (nextToken) {
      requestHeaders.set("Authorization", `Bearer ${nextToken}`);
      res = await fetch(url, {
        ...init,
        headers: requestHeaders,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    }
  }

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      payload = await res.text();
    }
    const message =
      typeof payload === "object" &&
      payload &&
      "message" in payload &&
      typeof (payload as { message: unknown }).message === "string"
        ? (payload as { message: string }).message
        : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const authApi = {
  login(email: string, password: string) {
    return api<{ user: import("@/types").User; tokens: AuthTokens }>("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
  },
  register(payload: {
    name: string;
    email: string;
    password: string;
    organizationName: string;
  }) {
    return api<{ user: import("@/types").User; tokens: AuthTokens }>("/auth/register", {
      method: "POST",
      body: payload,
      auth: false,
    });
  },
  me() {
    return api<import("@/types").User>("/auth/me");
  },
  logout() {
    return api<void>("/auth/logout", { method: "POST" });
  },
};
