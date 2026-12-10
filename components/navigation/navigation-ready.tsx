"use client";

import { useEffect } from "react";

import { completeNavigation } from "@/lib/navigation";

/**
 * Marks a redirect destination as rendered. Mount it on every route the
 * session/authorization handlers can navigate to (currently /login and /404).
 *
 * The navigation overlay stays up until this effect runs, which is after the
 * destination page has been committed to the DOM.
 */
export function NavigationReady() {
  useEffect(() => {
    completeNavigation();
  }, []);

  return null;
}
