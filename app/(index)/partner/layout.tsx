"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { AuthService } from "@/api/auth-service";

type PartnerLayoutProps = {
  children: ReactNode;
};

// The token lives in a cookie, which is not a reactive store. A no-op
// subscription lets useSyncExternalStore expose it without a hydration
// mismatch. The server snapshot is "unknown" (null), not "unauthenticated",
// so the guard waits for the client before deciding to redirect.
const subscribe = () => () => {};

const getClientSnapshot = (): boolean | null => {
  if (typeof window === "undefined") return null;

  return Boolean(AuthService.getAccessToken());
};

const getServerSnapshot = (): null => null;

/**
 * Partner area guard. The backend enforces the PARTNER role (403 responses are
 * redirected to /403 by the Axios client); this layout only keeps
 * unauthenticated visitors out of the partner pages.
 */
export default function PartnerLayout({ children }: PartnerLayoutProps) {
  const router = useRouter();

  const isAuthenticated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    // `null` means the cookie has not been read on the client yet. Redirecting
    // then would log out authenticated users during hydration or client-side
    // navigation.
    if (isAuthenticated === false) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated !== true) return null;

  return <>{children}</>;
}
