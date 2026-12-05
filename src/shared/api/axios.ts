import axios, { isAxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";

import type { SessionTokens } from "../../features/auth/types/auth.types";
import { authStorage } from "../../features/auth/utils/AuthStorage";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },

  timeout: 15000,
});

function isAuthRequest(url?: string) {
  return url === "/auth/login" || url === "/auth/refresh" || url === "/auth/register";
}

type RetriableRequest = InternalAxiosRequestConfig & {
  retriedAfterRefresh?: boolean;
  sessionVersion?: number;
};

api.interceptors.request.use((config: RetriableRequest) => {
  if (config.retriedAfterRefresh && config.sessionVersion !== authStorage.getVersion()) {
    throw new Error("تغيّرت جلسة الدخول.");
  }
  const accessToken = authStorage.getAccessToken();

  if (accessToken && !isAuthRequest(config.url)) {
    config.sessionVersion = authStorage.getVersion();
    config.headers.set(
      "Authorization",
      `Bearer ${accessToken}`,
    );
  }

  return config;
});

let refreshing: { token: string; result: Promise<void> } | undefined;

async function refreshSession(refreshToken: string) {
  try {
    const { data } = await api.post<{ success: boolean; data: SessionTokens }>(
      "/auth/refresh",
      { refreshToken },
    );

    if (!data.success || !data.data?.accessToken || !data.data.refreshToken) {
      throw new Error("تعذّر تجديد جلسة الدخول.");
    }

    if (authStorage.getRefreshToken() !== refreshToken) {
      throw new Error("تغيّرت جلسة الدخول.");
    }
    authStorage.setTokens(data.data);
  } catch (error) {
    if (
      authStorage.getRefreshToken() === refreshToken &&
      isAxiosError(error) &&
      [400, 401, 403].includes(error.response?.status ?? 0)
    ) {
      authStorage.clearSession();
      if (typeof window !== "undefined") window.location.replace("/");
    }
    throw error;
  } finally {
    if (refreshing?.token === refreshToken) refreshing = undefined;
  }
}

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!isAxiosError(error) || error.response?.status !== 401) throw error;

  const request = error.config as RetriableRequest | undefined;
  const refreshToken = authStorage.getRefreshToken();
  const accessToken = authStorage.getAccessToken();
  if (
    !request ||
    request.sessionVersion !== authStorage.getVersion() ||
    request.retriedAfterRefresh ||
    isAuthRequest(request.url) ||
    !request.headers.get("Authorization") ||
    !accessToken ||
    !refreshToken
  ) {
    throw error;
  }

  request.retriedAfterRefresh = true;
  if (request.headers.get("Authorization") === `Bearer ${accessToken}`) {
    if (refreshing?.token !== refreshToken) {
      refreshing = { token: refreshToken, result: refreshSession(refreshToken) };
    }
    await refreshing.result;
  }
  if (!authStorage.getAccessToken() || request.sessionVersion !== authStorage.getVersion()) throw error;

  return api.request(request);
});
