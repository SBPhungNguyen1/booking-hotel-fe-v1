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

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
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
    ].some((endpoint) => originalRequest?.url?.includes(endpoint));

    if (
      error.response.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      // Is refreshing -> wait
      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((newAccessToken) => {
            originalRequest.headers = originalRequest.headers || {};

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

            resolve(axiosClient(originalRequest));
          });
        });
      }

      isRefreshing = true;

      try {
        const refreshToken = AuthService.getRefreshToken();

        if (!refreshToken) {
          throw new Error("No refresh token");
        }

        const { data } = await axiosRefreshClient.post("/auth/refresh", {
          refreshToken,
        });

        const newAccessToken = data?.data?.access_token;

        if (!newAccessToken) {
          throw new Error("Refresh token response invalid");
        }

        // Backend don't return new refresh_token
        AuthService.saveTokens(newAccessToken, refreshToken);

        onRefreshed(newAccessToken);

        originalRequest.headers = originalRequest.headers || {};

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return axiosClient(originalRequest);
      } catch (refreshError) {
        AuthService.clearTokens();

        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // ========================
    // 403
    // ========================
    if (error.response.status === 403) {
      if (typeof window !== "undefined") {
        window.location.href = "/403";
      }
    }

    // ========================
    // 404
    // ========================
    if (
      error.response.status === 404 &&
      (error.response.data as { message?: string })?.message ===
        "Folder not found"
    ) {
      if (typeof window !== "undefined") {
        window.location.href = "/404";
      }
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
      if (typeof window !== "undefined") {
        window.location.href = "/403";
      }
    }

    return Promise.reject(new ApiError(message, error.response.status));
  }
);

export default axiosClient;
