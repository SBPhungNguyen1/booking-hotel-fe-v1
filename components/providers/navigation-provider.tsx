"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

import {
  clearRedirect,
  getRedirectPath,
  getServerRedirectPath,
  registerNavigationHandler,
  subscribeToRedirect,
} from "@/lib/navigation";
import LoadingSpinner from "@/components/ui/loading-spinner";

/**
 * Bridges the non-React navigation service used by Axios with the App Router.
 * While a redirect is pending it renders a full-screen cover so the user can
 * no longer see or interact with the page that triggered the redirect.
 *
 * The cover is intentionally not removed when the pathname changes: that can
 * happen before the destination has rendered. The destination pages call
 * `completeNavigation()` once they are committed instead.
 */
export function NavigationProvider() {
  const router = useRouter();

  const pendingRedirect = useSyncExternalStore(
    subscribeToRedirect,
    getRedirectPath,
    getServerRedirectPath
  );

  useEffect(() => {
    return registerNavigationHandler((path) => {
      router.replace(path);
    });
  }, [router]);

  // A browser back/forward gesture is a user-initiated navigation; do not
  // leave the overlay covering it forever.
  useEffect(() => {
    const handlePopState = () => {
      clearRedirect();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  if (!pendingRedirect) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-background"
    >
      <span className="sr-only">Redirecting…</span>
      <LoadingSpinner />
    </div>
  );
}
