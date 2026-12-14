"use client";

import { useEffect, type ReactNode } from "react";

import { AuthService } from "@/api/auth-service";
import { syncAuthSession } from "@/features/auth/session/auth-session";

/**
 * Bootstraps the client session and keeps it in sync with:
 * - login/logout/token refresh in this tab (custom event),
 * - login/logout in another tab (storage event),
 * - returning to the tab after the token or role changed (visibility).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void syncAuthSession();

    const handleAuthChanged = () => {
      void syncAuthSession();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === AuthService.USER_STORAGE_KEY) {
        void syncAuthSession();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncAuthSession();
      }
    };

    window.addEventListener(AuthService.AUTH_CHANGED_EVENT, handleAuthChanged);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleAuthChanged);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener(
        AuthService.AUTH_CHANGED_EVENT,
        handleAuthChanged
      );
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleAuthChanged);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return children;
}
