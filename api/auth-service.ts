import Cookies from "js-cookie";

import { normalizeRoles } from "@/lib/auth/roles";
import type { AuthUser } from "@/features/auth/types/auth.type";

import { SessionService } from "./session-service";

const AUTH_COOKIE_OPTIONS: Cookies.CookieAttributes = {
  path: "/",
  sameSite: "lax",
};

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

/**
 * Non-sensitive snapshot of the signed-in user, used only to render the
 * navigation shell (name/email/avatar). Roles are re-read from the access
 * token on every hydration and the backend remains authoritative.
 */
const USER_STORAGE_KEY = "booking.auth.user";

export const AUTH_CHANGED_EVENT = "booking:auth-changed";

const canUseDom = () => typeof window !== "undefined";

const isStoredUser = (value: unknown): value is AuthUser => {
  if (!value || typeof value !== "object") return false;

  const user = value as Record<string, unknown>;

  return (
    typeof user.id === "string" &&
    typeof user.email === "string" &&
    typeof user.full_name === "string" &&
    (typeof user.avatar_url === "string" || user.avatar_url === null)
  );
};

const readStoredUser = (): AuthUser | null => {
  if (!canUseDom()) return null;

  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);

    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);

    if (!isStoredUser(parsed)) return null;

    return {
      ...parsed,
      roles: normalizeRoles(parsed.roles),
    };
  } catch {
    return null;
  }
};

const writeStoredUser = (user: AuthUser | null) => {
  if (!canUseDom()) return;

  try {
    if (!user) {
      window.localStorage.removeItem(USER_STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Storage can be unavailable (private mode/quota). The session still works
    // from the access token; only the display name is lost.
  }
};

const notifyAuthChanged = () => {
  if (!canUseDom()) return;

  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
};

export const AuthService = {
  USER_STORAGE_KEY,
  AUTH_CHANGED_EVENT,

  getAccessToken: () => Cookies.get(ACCESS_TOKEN_KEY),
  getRefreshToken: () => Cookies.get(REFRESH_TOKEN_KEY),
  getStoredUser: readStoredUser,

  saveTokens: (accessToken: string, refreshToken: string) => {
    Cookies.set(ACCESS_TOKEN_KEY, accessToken, AUTH_COOKIE_OPTIONS);
    Cookies.set(REFRESH_TOKEN_KEY, refreshToken, AUTH_COOKIE_OPTIONS);
  },

  saveUser: (user: AuthUser) => {
    writeStoredUser(user);
    notifyAuthChanged();
  },

  /**
   * Persists the full login/OAuth session and notifies every mounted component
   * immediately (no reload, no stale login/register links).
   */
  saveSession: (
    accessToken: string,
    refreshToken: string,
    user: AuthUser
  ) => {
    Cookies.set(ACCESS_TOKEN_KEY, accessToken, AUTH_COOKIE_OPTIONS);
    Cookies.set(REFRESH_TOKEN_KEY, refreshToken, AUTH_COOKIE_OPTIONS);
    writeStoredUser(user);
    notifyAuthChanged();
  },

  notifyAuthChanged,

  /**
   * Clears tokens, the cached user and the HttpOnly proxy session cookie.
   * Idempotent so concurrent 401s are safe.
   */
  clearSession: () => {
    Cookies.remove(ACCESS_TOKEN_KEY, AUTH_COOKIE_OPTIONS);
    Cookies.remove(REFRESH_TOKEN_KEY, AUTH_COOKIE_OPTIONS);
    writeStoredUser(null);
    notifyAuthChanged();
    void SessionService.clear();
  },

  // Kept for existing callers.
  clearTokens: () => {
    AuthService.clearSession();
  },

  googleLogin() {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`;
  },
};
