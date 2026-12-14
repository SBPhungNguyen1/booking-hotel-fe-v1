"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { CircleFlag } from "react-circle-flags";
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  Star,
  Sun,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLangStore } from "@/stores/use-lang-store";
import { getRoleFlags } from "@/lib/auth/roles";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useLogout } from "@/features/auth/hooks/use-auth";
import {
  getUserDisplayName,
  getUserInitials,
} from "@/features/auth/utils/auth-user";

const navLinkClass = (isActive: boolean) =>
  `inline-flex items-center gap-1.5 rounded-[3px] px-2 py-2 text-sm font-semibold transition-colors sm:px-3 ${
    isActive
      ? "bg-white/15 text-white"
      : "text-white/85 hover:bg-white/10 hover:text-white"
  }`;

/**
 * Authentication-aware storefront header used by every public/customer page.
 * It is the only public header implementation; CustomerHeader re-exports it.
 */
export function PublicHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("public_header");
  const ta = useTranslations("auth_menu");
  const tc = useTranslations("common");

  const [isSwitchingLocale, startLocaleSwitch] = useTransition();

  const { resolvedTheme, setTheme } = useTheme();

  const language = useLangStore((state) => state.language);
  const changeLang = useLangStore((state) => state.changeLang);

  const { status, user, roles } = useAuthSession();
  const { logout, isPending: isLoggingOut } = useLogout();

  const { isAdmin, isPartner, isCustomer, hasRoles } = getRoleFlags(roles);
  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading";

  const displayName = getUserDisplayName(user);
  const initials = getUserInitials(user);

  const nextLocale = language === "vi" ? "en" : "vi";
  const nextLocaleLabel =
    nextLocale === "vi" ? tc("language.vietnamese") : tc("language.english");

  function handleToggleLang() {
    if (isSwitchingLocale) return;

    changeLang(nextLocale);

    startLocaleSwitch(() => {
      router.refresh();
    });
  }

  const isHotelsActive = pathname.startsWith("/hotels");
  const isBookingsActive = pathname.startsWith("/customer/bookings");
  const isReviewsActive = pathname.startsWith("/customer/reviews");

  const roleLabels = [
    isAdmin ? ta("role_admin") : null,
    isPartner ? ta("role_partner") : null,
    isCustomer ? ta("role_customer") : null,
  ].filter((label): label is string => Boolean(label));

  return (
    <header className="sticky top-0 z-40 bg-[#003580] text-white shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/hotels"
          className="text-xl font-bold tracking-tight text-white sm:text-2xl"
        >
          Booking<span className="text-[#6bb9f0]">.com</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/hotels"
            aria-current={isHotelsActive ? "page" : undefined}
            className={navLinkClass(isHotelsActive)}
          >
            {t("nav_hotels")}
          </Link>

          {isAuthenticated && isCustomer ? (
            <>
              <Link
                href="/customer/bookings"
                aria-current={isBookingsActive ? "page" : undefined}
                aria-label={t("nav_bookings")}
                title={t("nav_bookings")}
                className={navLinkClass(isBookingsActive)}
              >
                <CalendarDays className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">{t("nav_bookings")}</span>
              </Link>

              <Link
                href="/customer/reviews"
                aria-current={isReviewsActive ? "page" : undefined}
                aria-label={t("nav_my_reviews")}
                title={t("nav_my_reviews")}
                className={navLinkClass(isReviewsActive)}
              >
                <Star className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">{t("nav_my_reviews")}</span>
              </Link>
            </>
          ) : null}

          <Button
            type="button"
            variant="ghost"
            disabled={isSwitchingLocale}
            className="h-10 gap-2 px-2.5 text-white hover:bg-white/10 hover:text-white"
            aria-label={tc("language.switch_to", {
              language: nextLocaleLabel,
            })}
            title={tc("language.switch_to", { language: nextLocaleLabel })}
            onClick={handleToggleLang}
          >
            <CircleFlag
              countryCode={language === "vi" ? "vn" : "gb"}
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold uppercase tracking-wide">
              {language}
            </span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            className="relative size-10 text-white hover:bg-white/10 hover:text-white"
            aria-label={tc("theme.toggle")}
            title={tc("theme.toggle")}
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {isLoading ? (
            <div
              className="ml-1 flex items-center gap-2 border-l border-white/20 pl-2"
              aria-hidden="true"
            >
              <Skeleton className="h-9 w-20 bg-white/20" />
              <Skeleton className="h-9 w-20 bg-white/20" />
            </div>
          ) : isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    className="ml-1 h-10 gap-2 rounded-full border border-white/20 bg-white/10 px-1.5 pr-3 hover:bg-white/20"
                    aria-label={ta("account_menu")}
                  >
                    <Avatar size="sm" className="size-7">
                      {user?.avatar_url ? (
                        <AvatarImage src={user.avatar_url} alt="" />
                      ) : null}
                      <AvatarFallback className="bg-white/20 text-xs font-semibold text-white">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-28 truncate text-sm font-semibold sm:inline">
                      {displayName}
                    </span>
                  </Button>
                }
              />

              <DropdownMenuContent
                side="bottom"
                align="end"
                className="w-64 min-w-64"
              >
                <DropdownMenuLabel className="space-y-1 px-2 py-2">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {displayName || ta("account")}
                  </span>
                  {user?.email ? (
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  ) : null}
                  {roleLabels.length > 0 ? (
                    <span className="flex flex-wrap gap-1 pt-1">
                      {roleLabels.map((label) => (
                        <span
                          key={label}
                          className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
                        >
                          {label}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                {/* Portals are role-gated. Multi-role users see every portal
                    they can access without duplicating the customer links. */}
                {isAdmin ? (
                  <DropdownMenuItem render={<Link href="/admin/dashboard" />}>
                    <LayoutDashboard className="h-4 w-4" />
                    {ta("admin_portal")}
                  </DropdownMenuItem>
                ) : null}

                {isPartner ? (
                  <DropdownMenuItem render={<Link href="/partner/dashboard" />}>
                    <Building2 className="h-4 w-4" />
                    {ta("partner_portal")}
                  </DropdownMenuItem>
                ) : null}

                {isAdmin || isPartner ? <DropdownMenuSeparator /> : null}

                {/* Customer links are already in the desktop nav; expose them
                    here for the compact mobile layout. */}
                {isCustomer ? (
                  <div className="sm:hidden">
                    <DropdownMenuItem
                      render={<Link href="/customer/bookings" />}
                    >
                      <CalendarDays className="h-4 w-4" />
                      {t("nav_bookings")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      render={<Link href="/customer/reviews" />}
                    >
                      <Star className="h-4 w-4" />
                      {t("nav_my_reviews")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </div>
                ) : null}

                {hasRoles ? (
                  <>
                    <DropdownMenuItem
                      render={<Link href="/account/profile" />}
                    >
                      <User className="h-4 w-4" />
                      {ta("profile")}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      render={<Link href="/account/change-password" />}
                    >
                      <Settings className="h-4 w-4" />
                      {ta("change_password")}
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />
                  </>
                ) : null}

                <DropdownMenuItem
                  variant="destructive"
                  disabled={isLoggingOut}
                  onClick={() => logout()}
                >
                  <LogOut className="h-4 w-4" />
                  {ta("logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <div className="ml-1 hidden border-l border-white/20 pl-2 sm:block" />

              <Link
                href="/login"
                className="hidden items-center gap-1.5 rounded-[3px] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:inline-flex"
              >
                {t("nav_login")}
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-[3px] bg-white px-3 py-2 text-sm font-semibold text-[#003580] transition-colors hover:bg-white/90"
              >
                {t("nav_register")}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
