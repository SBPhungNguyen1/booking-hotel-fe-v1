import Link from "next/link";

import { NavigationReady } from "@/components/navigation/navigation-ready";
import { Button } from "@/components/ui/button";

/**
 * Shared "not found / no access" screen. Used by both the explicit `/404`
 * redirect destination and App Router's `not-found` boundary.
 */
export function NotFoundContent() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <NavigationReady />

      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        404
      </p>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          This page is not available
        </h1>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">
          You may not have access to this page, or the address may be
          incorrect.
        </p>
      </div>

      <Button nativeButton={false} render={<Link href="/" />}>
        Back to home
      </Button>
    </main>
  );
}
