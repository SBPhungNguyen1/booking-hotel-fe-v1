import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { AuthService } from "./auth-service";
import { useLangStore } from "@/stores/use-lang-store";
import { ApiError } from "@/lib/errors";

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
});

// Client - refresh token
const axiosRefreshClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
});

// The backend is mounted under the global `/api` prefix and its refresh DTO
// expects `refresh_token` (snake_case). Getting either wrong makes every
// refresh attempt fail, which used to clear the session on the next 401.
const REFRESH_TOKEN_URI = "/api/auth/refresh";

// Only one refresh request may be in flight at a time. Every concurrent 401
// awaits the same promise instead of racing to rotate the refresh token.
let refreshPromise: Promise<string> | null = null;

const redirectTo = (path: string) => {
  if (typeof window === "undefined") return;
  if (window.location.pathname === path) return;

  window.location.href = path;
};

const handleSessionExpired = () => {
  AuthService.clearTokens();
  redirectTo("/login");
};

const getRequestAccessToken = (
  config: CustomAxiosRequestConfig
): string | undefined => {
  const header = config.headers?.Authorization ?? config.headers?.authorization;

  if (typeof header !== "string") return undefined;

  return header.replace(/^Bearer\s+/i, "");
};

const refreshAccessToken = (): Promise<string> => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = AuthService.getRefreshToken();

    if (!refreshToken) {
      throw new ApiError("No refresh token", 401);
    }

    const { data } = await axiosRefreshClient.post<{
      data?: { access_token?: string; refresh_token?: string };
    }>(REFRESH_TOKEN_URI, {
      refresh_token: refreshToken,
    });

    const newAccessToken = data?.data?.access_token;

    if (!newAccessToken) {
      throw new ApiError("Refresh token response invalid", 401);
    }

    // The backend rotates refresh tokens. Preserve the current one only when
    // the response does not include a replacement.
    const newRefreshToken = data?.data?.refresh_token ?? refreshToken;

    // Persist before retrying so the request interceptor attaches the new token.
    AuthService.saveTokens(newAccessToken, newRefreshToken);

    return newAccessToken;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

// REQUEST INTERCEPTOR
axiosClient.interceptors.request.use(
  (config) => {
    const accessToken = AuthService.getAccessToken();

    config.headers = config.headers || {};

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    const language = useLangStore.getState().language;

    config.headers["Accept-Language"] = language === "vi" ? "vi" : "en";

    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR
axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    if (!error.response) {
      return Promise.reject(new ApiError("No response from server", 503));
    }

    // ========================
    // 401 -> Refresh Token
    // ========================
    const isAuthEndpoint = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/auth/google",
      "/auth/logout",
    ].some((endpoint) => originalRequest?.url?.includes(endpoint));

    if (
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      const currentAccessToken = AuthService.getAccessToken();
      const tokenUsed = getRequestAccessToken(originalRequest);

      // Another request may already have refreshed the token while this request
      // was in flight. Retry with the latest token instead of refreshing again.
      if (currentAccessToken && tokenUsed !== currentAccessToken) {
        originalRequest._retry = true;
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${currentAccessToken}`;

        return axiosClient(originalRequest);
      }

      const hasSession = Boolean(
        currentAccessToken || AuthService.getRefreshToken()
      );

      // Anonymous requests receive a normal 401; they must not be redirected.
      if (hasSession) {
        originalRequest._retry = true;

        try {
          const newAccessToken = await refreshAccessToken();

          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          return axiosClient(originalRequest);
        } catch (refreshError) {
          // Queued requests all reject through the shared refresh promise, so
          // clearing the session and redirecting here is safe and runs once.
          handleSessionExpired();

          return Promise.reject(
            refreshError instanceof ApiError
              ? refreshError
              : new ApiError(
                  "Your session has expired. Please sign in again.",
                  401
                )
          );
        }
      }
    }

    // ========================
    // 403
    // ========================
    if (error.response.status === 403) {
      redirectTo("/403");
    }

    // ========================
    // 404
    // ========================
    if (
      error.response.status === 404 &&
      (error.response.data as { message?: string })?.message ===
        "Folder not found"
    ) {
      redirectTo("/404");
    }

    // ========================
    // Parse API Error
    // ========================
    const rawData = error.response.data;

    let message = "Error occurred";

    if (typeof rawData === "string") {
      message = rawData;
    } else if (typeof rawData === "object" && rawData !== null) {
      const data = rawData as {
        message?: string | string[];
        error?: string;
      };

      if (Array.isArray(data.message)) {
        message = data.message.join(", ");
      } else if (data.message) {
        message = data.message;
      } else if (data.error) {
        message = data.error;
      }
    }

    if (
      message.toLowerCase().includes("unauthorized") &&
      error.response.status !== 401
    ) {
      redirectTo("/403");
    }

    return Promise.reject(new ApiError(message, error.response.status));
  }
);

export default axiosClient;
