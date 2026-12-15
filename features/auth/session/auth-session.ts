import { AuthService } from "@/api/auth-service";
import { refreshAccessToken } from "@/api/token-refresh";
import { normalizeRoles } from "@/lib/auth/roles";
import { decodeAccessToken } from "@/lib/auth/token";
import { ApiError } from "@/lib/errors";
import { useLangStore } from "@/stores/use-lang-store";

import { useAuthStore } from "../store/auth-store";
import type { AuthUser } from "../types/auth.type";
import { toAuthUser } from "../utils/auth-user";

const getLanguage = () => {
  if (typeof window === "undefined") return "en";

  return useLangStore.getState().language === "vi" ? "vi" : "en";
};

/**
 * Builds a session user from JWT claims, merging the non-sensitive stored
 * snapshot (name/avatar) when it belongs to the same subject.
 */
export const buildUserFromAccessToken = (
  accessToken: string | null | undefined,
  fallbackRoles?: unknown
): AuthUser | null => {
  const claims = decodeAccessToken(accessToken);
  const stored = AuthService.getStoredUser();

  if (!claims) {
    // Opaque/undecodable token: keep whatever verified identity was stored.
    if (!stored) return null;

    return {
      ...stored,
      roles:
        normalizeRoles(fallbackRoles).length > 0
          ? normalizeRoles(fallbackRoles)
          : stored.roles,
    };
  }

  const sameUser = !stored || !claims.sub || stored.id === claims.sub;
  const base = sameUser ? stored : null;
  const fallback = normalizeRoles(fallbackRoles);
  const roles =
    claims.roles.length > 0
      ? claims.roles
      : fallback.length > 0
        ? fallback
        : normalizeRoles(base?.roles);

  return {
    id: base?.id || claims.sub || "",
    email: base?.email || claims.email || "",
    full_name: base?.full_name || claims.email || "",
    avatar_url: base?.avatar_url ?? null,
    roles,
  };
};

/**
 * Persists a completed login/OAuth and updates the store synchronously, so the
 * header changes before the next paint (no reload, no stale Login/Register).
 */
export const establishAuthSession = (
  accessToken: string,
  refreshToken: string,
  user: AuthUser
) => {
  const normalizedUser = toAuthUser(user) ?? {
    ...user,
    roles: normalizeRoles(user.roles),
  };

  AuthService.saveSession(accessToken, refreshToken, normalizedUser);
  useAuthStore.getState().setAuthenticated(normalizedUser);
};

export const clearAuthSession = () => {
  AuthService.clearSession();
  useAuthStore.getState().setUnauthenticated();
};

/**
 * Forces a token refresh and synchronizes the store with the refreshed
 * session. Unlike `syncAuthSession`, this refreshes even when the current
 * access token is still valid, because its role claims may be stale (for
 * example after a CUSTOMER registers as a Partner and the backend adds the
 * PARTNER role in the database). Roles always come from the backend-issued
 * refreshed token, never from local assumptions.
 *
 * `refreshAccessToken` is single-flight, persists the rotated tokens,
 * re-establishes the HttpOnly proxy session and notifies `AuthProvider`.
 * This helper then persists the user snapshot derived from the new token
 * and updates the Zustand store synchronously. A failed refresh leaves any
 * existing session untouched (except for the 401/403 case already handled
 * inside `refreshAccessToken`) and rejects so callers can offer recovery.
 */
export const refreshAuthSession = async (): Promise<AuthUser> => {
  const accessToken = await refreshAccessToken(getLanguage());

  const claims = decodeAccessToken(accessToken);

  if (!claims || claims.exp === null || claims.exp * 1000 <= Date.now()) {
    throw new ApiError("Unable to refresh the session", 401);
  }

  const user = buildUserFromAccessToken(accessToken);

  if (!user) {
    throw new ApiError("Unable to refresh the session", 401);
  }

  AuthService.saveUser(user);
  useAuthStore.getState().setAuthenticated(user);

  return user;
};

let syncPromise: Promise<void> | null = null;

/**
 * Resolves the session from cookies exactly once at a time.
 *
 * - Valid access token -> authenticated from its claims.
 * - Expired/missing access token + refresh token -> refresh, then authenticate.
 * - No tokens / failed refresh -> unauthenticated.
 *
 * The initial store status is `loading`, so callers can keep rendering a
 * skeleton instead of treating an unresolved session as a guest.
 */
export const syncAuthSession = (): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();
  if (syncPromise) return syncPromise;

  const accessToken = AuthService.getAccessToken();
  const refreshToken = AuthService.getRefreshToken();

  if (!accessToken && !refreshToken) {
    useAuthStore.getState().setUnauthenticated();
    return Promise.resolve();
  }

  syncPromise = (async () => {
    let token = accessToken;

    if (!token) {
      try {
        token = await refreshAccessToken(getLanguage());
      } catch (error) {
        const status =
          error instanceof ApiError ? error.statusCode : undefined;

        if (status === 401 || status === 403) {
          clearAuthSession();
          return;
        }

        // Transient failure: keep the refresh token so a later visibility
        // change or reload can retry, but do not render privileged UI.
        useAuthStore.getState().setUnauthenticated();
        return;
      }
    } else {
      const claims = decodeAccessToken(token);
      const isExpired =
        !claims || claims.exp === null || claims.exp * 1000 <= Date.now();

      if (isExpired && refreshToken) {
        try {
          token = await refreshAccessToken(getLanguage());
        } catch (error) {
          const status =
            error instanceof ApiError ? error.statusCode : undefined;

          if (status === 401 || status === 403) {
            clearAuthSession();
            return;
          }

          useAuthStore.getState().setUnauthenticated();
          return;
        }
      }
    }

    const claims = decodeAccessToken(token);

    if (!claims || claims.exp === null || claims.exp * 1000 <= Date.now()) {
      clearAuthSession();
      return;
    }

    const user = buildUserFromAccessToken(token);

    if (user) {
      useAuthStore.getState().setAuthenticated(user);
      return;
    }

    if (!refreshToken) {
      clearAuthSession();
      return;
    }

    useAuthStore.getState().setUnauthenticated();
  })().finally(() => {
    syncPromise = null;
  });

  return syncPromise;
};
