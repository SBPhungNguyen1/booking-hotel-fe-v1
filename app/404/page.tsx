import type { Metadata } from "next";

import { NotFoundContent } from "@/components/navigation/not-found-content";

export const metadata: Metadata = {
  title: "Page not found",
};

/**
 * Real destination for the app's "forbidden" navigation (403).
 *
 * Next.js reserves the `/404` page path and always responds with a 404 status
 * for it, but the custom UI still renders. `app/not-found.tsx` provides the
 * same screen for every other unknown URL and for the initial (pre-hydration)
 * not-found boundary.
 */
export default function NotFoundPage() {
  return <NotFoundContent />;
}
