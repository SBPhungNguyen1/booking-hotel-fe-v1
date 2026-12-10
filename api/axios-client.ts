import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

import { navigateTo } from "@/lib/navigation";
import { ApiError } from "@/lib/errors";
import { useLangStore } from "@/stores/use-lang-store";

import { AuthService } from "./auth-service";
import { SessionService } from "./session-service";

// ========================
// TYPES
// ========================

declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
    _retry?: boolean;
  }
}

type InternalCustomConfig = InternalAxiosRequestConfig & {
  skipAuth?: boolean;
  _retry?: boolean;
};

interface RefreshTokenResponse {
  data?: {
    access_token?: string;
    refresh_token?: string;
  };
}

// ========================
// AXIOS INSTANCES
// ========================

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const TIMEOUT = 30000;

const axiosClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
});

const axiosRefreshClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
});

// ========================
// CONSTANTS
// ========================

const REFRESH_TOKEN_URI = "/api/auth/refresh";

// Endpoints that must not send the access token.
const NO_AUTH_HEADER_ENDPOINTS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/google",
];

// Endpoints that must not trigger automatic refresh.
const NO_REFRESH_ENDPOINTS = [...NO_AUTH_HEADER_ENDPOINTS, "/auth/logout"];

// Authentication endpoints must never be redirected on 403: they describe a
// failed sign-in/logout attempt, not a forbidden page.
const NO_FORBIDDEN_REDIRECT_ENDPOINTS = NO_REFRESH_ENDPOINTS;

// ========================
// REFRESH TOKEN LOCK
// ========================

// Every concurrent 401 awaits this single promise instead of rotating the
// refresh token multiple times.
let refreshPromise: Promise<string> | null = null;

// ========================
// HELPERS
// ========================

const redirectTo = (path: string, options?: { replaceDocument?: boolean }) => {
  navigateTo(path, options);
};

/**
 * Ends the local session and leaves the protected page. `navigateTo` is
 * idempotent, so concurrent 401s only produce a single navigation.
 */
const handleSessionExpired = () => {
  AuthService.clearTokens();
  redirectTo("/login");
};

// A 403 that arrives after the session-expiry redirect must not move the user
// from /login to /404.
const AUTH_PAGE_PREFIXES = ["/login", "/register", "/auth"];

const isOnAuthPage = () => {
  if (typeof window === "undefined") return false;

  return AUTH_PAGE_PREFIXES.some(
    (prefix) =>
      window.location.pathname === prefix ||
      window.location.pathname.startsWith(`${prefix}/`)
  );
};

const handleForbidden = () => {
  if (isOnAuthPage()) return;

  if (refreshPromise) {
    void refreshPromise.then(
      () => redirectTo("/404", { replaceDocument: true }),
      () => undefined
    );

    return;
  }

  redirectTo("/404", { replaceDocument: true });
};

const getLanguage = () => {
  return useLangStore.getState().language === "vi" ? "vi" : "en";
};

const matchesEndpoint = (
  url: string | undefined,
  endpoints: string[]
): boolean => {
  if (!url) return false;

  const pathname = url.split("?")[0].replace(/\/+$/, "");

  return endpoints.some(
    (endpoint) => pathname === endpoint || pathname.endsWith(endpoint)
  );
};

const getRequestAccessToken = (
  config: InternalCustomConfig
): string | undefined => {
  const authorization = config.headers.get("Authorization");

  if (typeof authorization !== "string") {
    return undefined;
  }

  return authorization.replace(/^Bearer\s+/i, "");
};

const parseErrorMessage = (error: AxiosError): string => {
  const rawData = error.response?.data;

  if (typeof rawData === "string") {
    return rawData;
  }

  if (typeof rawData === "object" && rawData !== null) {
    const data = rawData as {
      message?: string | string[];
      error?: string;
    };

    if (Array.isArray(data.message)) {
      return data.message.join(", ");
    }

    if (data.message) {
      return data.message;
    }

    if (data.error) {
      return data.error;
    }
  }

  return error.message || "Error occurred";
};

// ========================
// REFRESH ACCESS TOKEN
// ========================

const refreshAccessToken = (): Promise<string> => {
  // Reuse the in-flight refresh request.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const refreshToken = AuthService.getRefreshToken();

      if (!refreshToken) {
        throw new ApiError("No refresh token", 401);
      }

      const { data } = await axiosRefreshClient.post<RefreshTokenResponse>(
        REFRESH_TOKEN_URI,
        {
          refresh_token: refreshToken,
        },
        {
          headers: {
            "Accept-Language": getLanguage(),
          },
        }
      );

      const newAccessToken = data?.data?.access_token;

      if (!newAccessToken) {
        throw new ApiError("Invalid refresh token response", 401);
      }

      const newRefreshToken = data.data?.refresh_token ?? refreshToken;

      AuthService.saveTokens(newAccessToken, newRefreshToken);

      void SessionService.establish(newAccessToken);

      return newAccessToken;
    } catch (error) {
      handleSessionExpired();

      throw error instanceof ApiError
        ? error
        : new ApiError("Your session has expired. Please sign in again.", 401);
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

// ========================
// REQUEST INTERCEPTOR
// ========================

axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const customConfig = config as InternalCustomConfig;

    config.headers = config.headers || {};

    config.headers.set("Accept-Language", getLanguage());

    const shouldSkipAuth =
      customConfig.skipAuth ||
      matchesEndpoint(config.url, NO_AUTH_HEADER_ENDPOINTS);

    if (shouldSkipAuth) {
      config.headers.delete("Authorization");
      return config;
    }

    const accessToken = AuthService.getAccessToken();

    if (accessToken) {
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ========================
// RESPONSE INTERCEPTOR
// ========================

axiosClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    // No HTTP response.
    if (!error.response) {
      return Promise.reject(new ApiError("No response from server", 503));
    }

    const originalRequest = error.config as InternalCustomConfig | undefined;

    const status = error.response.status;

    const isAuthEndpoint = matchesEndpoint(
      originalRequest?.url,
      NO_REFRESH_ENDPOINTS
    );

    // ========================
    // 401 -> REFRESH TOKEN
    // ========================

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest.skipAuth &&
      !isAuthEndpoint
    ) {
      const currentAccessToken = AuthService.getAccessToken();

      const tokenUsed = getRequestAccessToken(originalRequest);

      const hasSession = Boolean(
        currentAccessToken || AuthService.getRefreshToken()
      );

      if (originalRequest._retry) {
        if (hasSession) {
          handleSessionExpired();
        }
      } else if (currentAccessToken && tokenUsed !== currentAccessToken) {
        originalRequest._retry = true;

        originalRequest.headers.set(
          "Authorization",
          `Bearer ${currentAccessToken}`
        );

        return axiosClient(originalRequest);
      } else if (hasSession) {
        originalRequest._retry = true;

        try {
          const newAccessToken = await refreshAccessToken();

          originalRequest.headers.set(
            "Authorization",
            `Bearer ${newAccessToken}`
          );

          return axiosClient(originalRequest);
        } catch (refreshError) {
          return Promise.reject(refreshError);
        }
      }
      // Anonymous requests receive a normal 401 and are not redirected.
    }

    // ========================
    // 403 -> REDIRECT TO /404
    // ========================

    if (
      status === 403 &&
      !matchesEndpoint(originalRequest?.url, NO_FORBIDDEN_REDIRECT_ENDPOINTS)
    ) {
      handleForbidden();
    }

    // ========================
    // PARSE API ERROR
    // ========================

    return Promise.reject(new ApiError(parseErrorMessage(error), status));
  }
);

export default axiosClient;
