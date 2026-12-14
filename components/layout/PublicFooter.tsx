"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";
import { getRoleFlags } from "@/lib/auth/roles";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";

const linkClass = "hover:text-white hover:underline transition-colors";

export function PublicFooter() {
  const t = useTranslations("public_footer");
  const tc = useTranslations("common");
  const ta = useTranslations("auth_menu");

  const { status, roles } = useAuthSession();
  const { isCustomer, hasRoles } = getRoleFlags(roles);
  const isLoading = status === "loading";
  const isAuthenticated = status === "authenticated";

  return (
    <footer className="bg-[#003580] text-white/80">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/hotels"
              className="text-xl font-bold tracking-tight text-white"
            >
              Booking<span className="text-[#6bb9f0]">.com</span>
            </Link>
            <p className="mt-3 text-sm text-white/70">
              {t("description")}
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white">{t("explore")}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/hotels" className={linkClass}>
                  {t("nav_hotels")}
                </Link>
              </li>
              <li>
                <Link href="/hotels" className={linkClass}>
                  {t("nav_search_hotels")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white">{t("support")}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="#" className={linkClass}>
                  {t("help_center")}
                </Link>
              </li>
              <li>
                <Link href="#" className={linkClass}>
                  {t("contact_us")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white">{t("account")}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {isLoading ? (
                <>
                  <li aria-hidden="true">
                    <Skeleton className="h-4 w-24 bg-white/20" />
                  </li>
                  <li aria-hidden="true">
                    <Skeleton className="h-4 w-20 bg-white/20" />
                  </li>
                </>
              ) : isAuthenticated ? (
                <>
                  {isCustomer ? (
                    <li>
                      <Link href="/customer/bookings" className={linkClass}>
                        {t("nav_my_bookings")}
                      </Link>
                    </li>
                  ) : null}

                  {hasRoles ? (
                    <li>
                      <Link href="/account/profile" className={linkClass}>
                        {ta("profile")}
                      </Link>
                    </li>
                  ) : null}
                </>
              ) : (
                <>
                  <li>
                    <Link href="/login" className={linkClass}>
                      {tc("nav.login")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className={linkClass}>
                      {tc("nav.register")}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-4 border-t border-white/20 pt-6 md:flex-row md:justify-between">
          <p className="text-xs text-white/60">
            {tc("footer.copyright", { year: new Date().getFullYear() })}
          </p>

          <div className="flex gap-6 text-xs">
            <Link href="#" className="text-white/60 hover:text-white transition-colors">
              {t("terms_of_service")}
            </Link>
            <Link href="#" className="text-white/60 hover:text-white transition-colors">
              {t("privacy_policy")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
