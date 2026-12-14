"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { CircleFlag } from "react-circle-flags";
import {
  Building2,
  ChevronsUpDown,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  Sun,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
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

type Portal = "admin" | "partner";

interface PortalHeaderProps {
  portal: Portal;
  title: string;
}

/**
 * Shared admin/partner portal header. Each portal shows the signed-in user and
 * only the alternate portal the user is actually allowed to open.
 */
export function PortalHeader({ portal, title }: PortalHeaderProps) {
  const router = useRouter();
  const tc = useTranslations("common");
  const ta = useTranslations("auth_menu");

  const [isSwitchingLocale, startLocaleSwitch] = useTransition();

  const { resolvedTheme, setTheme } = useTheme();

  const language = useLangStore((state) => state.language);
  const changeLang = useLangStore((state) => state.changeLang);

  const { status, user, roles } = useAuthSession();
  const { logout, isPending: isLoggingOut } = useLogout();

  const { isAdmin, isPartner, isCustomer, hasRoles } = getRoleFlags(roles);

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

  const alternatePortal =
    portal === "admin" && isPartner
      ? {
          href: "/partner/dashboard",
          label: ta("partner_portal"),
          icon: Building2,
        }
      : portal === "partner" && isAdmin
        ? {
            href: "/admin/dashboard",
            label: ta("admin_portal"),
            icon: LayoutDashboard,
          }
        : null;

  const roleLabels = [
    isAdmin ? ta("role_admin") : null,
    isPartner ? ta("role_partner") : null,
    isCustomer ? ta("role_customer") : null,
  ].filter((label): label is string => Boolean(label));

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4 bg-background">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger />

        <div className="hidden h-5 w-px bg-border sm:block" />

        <span className="truncate text-sm font-medium text-primary">
          {title}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="relative size-10 text-muted-foreground hover:text-foreground"
          aria-label={tc("theme.toggle")}
          title={tc("theme.toggle")}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />

          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          disabled={isSwitchingLocale}
          className="h-10 gap-2 px-2.5 text-muted-foreground hover:text-foreground"
          aria-label={tc("language.switch_to", {
            language: nextLocaleLabel,
          })}
          title={tc("language.switch_to", {
            language: nextLocaleLabel,
          })}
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

        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

        {isLoading ? (
          <Skeleton className="h-9 w-36" />
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 gap-2 px-1.5 sm:pr-3"
                  aria-label={ta("account_menu")}
                >
                  <Avatar size="sm" className="size-7">
                    {user?.avatar_url ? (
                      <AvatarImage src={user.avatar_url} alt="" />
                    ) : null}
                    <AvatarFallback className="bg-muted text-xs font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-36 truncate text-sm font-semibold sm:inline">
                    {displayName || ta("account")}
                  </span>
                  <ChevronsUpDown className="hidden size-4 text-muted-foreground sm:inline" />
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

              {alternatePortal ? (
                <>
                  <DropdownMenuItem
                    render={<Link href={alternatePortal.href} />}
                  >
                    <alternatePortal.icon className="h-4 w-4" />
                    {alternatePortal.label}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              ) : null}

              {hasRoles ? (
                <>
                  <DropdownMenuItem render={<Link href="/account/profile" />}>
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
        )}
      </div>
    </header>
  );
}
