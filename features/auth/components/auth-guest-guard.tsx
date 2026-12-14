"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { getDefaultLandingPath } from "@/lib/auth/roles";
import { sanitizeReturnUrl } from "@/lib/auth/routes";
import LoadingSpinner from "@/components/ui/loading-spinner";

import { useAuthSession } from "../hooks/use-auth-session";

/**
 * Keeps authenticated users away from /login and /register. While the session
 * is loading (or while redirecting an authenticated user) a stable loading
 * screen is rendered instead of the guest form, so Login/Register never flash.
 */
export function GuestOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const t = useTranslations("auth_menu");
  const { status, roles } = useAuthSession();

  useEffect(() => {
    if (status !== "authenticated") return;

    const params = new URLSearchParams(window.location.search);
    const requested = sanitizeReturnUrl(params.get("returnUrl"), roles);
    const destination = requested ?? getDefaultLandingPath(roles);

    router.replace(destination);
  }, [status, roles, router]);

  if (status !== "unauthenticated") {
    return (
      <main
        role="status"
        aria-live="polite"
        className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#f5f7fa] px-4 text-center"
      >
        <LoadingSpinner />
        <p className="text-sm text-muted-foreground">{t("loading_session")}</p>
      </main>
    );
  }

  return children;
}
