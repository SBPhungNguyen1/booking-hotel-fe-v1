import { ApiError } from "@/lib/errors";

import { AuthService } from "./auth-service";
import { SessionService } from "./session-service";

interface RefreshTokenResponse {
  data?: {
    access_token?: unknown;
    refresh_token?: unknown;
  };
}

const REFRESH_TOKEN_URI = "/api/auth/refresh";
const REFRESH_TIMEOUT_MS = 10000;

const API_URL = process.env.NEXT_PUBLIC_API_URL;

let refreshPromise: Promise<string> | null = null;

export const getPendingTokenRefresh = (): Promise<string> | null =>
  refreshPromise;

/**
 * Single-flight refresh routine shared by the Axios interceptor and the auth
 * session bootstrap. Concurrent 401s wait for the same rotation instead of
 * consuming the refresh token multiple times.
 */
export const refreshAccessToken = (language = "en"): Promise<string> => {
  if (refreshPromise) return refreshPromise;

  const pending = (async () => {
    const refreshToken = AuthService.getRefreshToken();

    if (!refreshToken) {
      throw new ApiError("No refresh token", 401);
    }

    if (!API_URL) {
      throw new ApiError("Authentication is not configured", 503);
    }

    let response: Response;

    try {
      response = await fetch(`${API_URL.replace(/\/+$/, "")}${REFRESH_TOKEN_URI}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": language,
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
        signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
      });
    } catch {
      throw new ApiError("Unable to refresh the session", 503);
    }

    if (response.status === 401 || response.status === 403) {
      AuthService.clearSession();

      throw new ApiError(
        "Your session has expired. Please sign in again.",
        401
      );
    }

    if (!response.ok) {
      throw new ApiError("Unable to refresh the session", response.status);
    }

    let payload: RefreshTokenResponse;

    try {
      payload = (await response.json()) as RefreshTokenResponse;
    } catch {
      throw new ApiError("Invalid refresh token response", 401);
    }

    const newAccessToken = payload.data?.access_token;

    if (typeof newAccessToken !== "string" || newAccessToken.length === 0) {
      throw new ApiError("Invalid refresh token response", 401);
    }

    const newRefreshToken =
      typeof payload.data?.refresh_token === "string" &&
      payload.data.refresh_token.length > 0
        ? payload.data.refresh_token
        : refreshToken;

    AuthService.saveTokens(newAccessToken, newRefreshToken);

    await SessionService.establish(newAccessToken);

    // Let the auth store re-read the rotated token immediately. Its role
    // claims may have changed (for example after an admin grants a role).
    AuthService.notifyAuthChanged();

    return newAccessToken;
  })().finally(() => {
    refreshPromise = null;
  });

  refreshPromise = pending;

  return pending;
};
