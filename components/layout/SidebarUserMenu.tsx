"use client";

import { ChevronsUpDown, KeyRound, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useLogout } from "@/features/auth/hooks/use-auth";
import {
  getUserDisplayName,
  getUserInitials,
} from "@/features/auth/utils/auth-user";
import { cn } from "@/lib/utils";
import { isNavigationItemActive } from "@/lib/navigation";

type SidebarUserMenuProps = {
  user?: { name?: string | null; email?: string | null };
};

export function SidebarUserMenu({ user }: SidebarUserMenuProps) {
  const pathname = usePathname();
  const ta = useTranslations("auth_menu");
  const { state } = useSidebar();

  const { status, user: sessionUser } = useAuthSession();
  const { logout, isPending: isLoggingOut } = useLogout();

  const isCollapsed = state === "collapsed";
  const displayName = user?.name ?? getUserDisplayName(sessionUser);
  const displayEmail = user?.email ?? sessionUser?.email ?? "";
  const initials = user?.name
    ? user.name.slice(0, 2).toUpperCase()
    : getUserInitials(sessionUser);
  const avatarUrl = user?.name ? null : (sessionUser?.avatar_url ?? null);

  const handleLogout = () => {
    logout();
  };

  const isProfileActive = isNavigationItemActive(pathname, {
    href: "/account/profile",
  });
  const isChangePasswordActive = isNavigationItemActive(pathname, {
    href: "/account/change-password",
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            title={isCollapsed ? displayName || undefined : undefined}
            className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            aria-label={ta("account_menu")}
          >
            {status === "loading" ? (
              <Skeleton className="size-8 shrink-0 rounded-full bg-white/20" />
            ) : (
              <Avatar className="size-8 ring-1 ring-white/25">
                {avatarUrl ? (
                  <AvatarImage src={avatarUrl} alt="" />
                ) : null}
                <AvatarFallback className="bg-white/15 text-xs font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
            )}

            <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
              {status === "loading" ? (
                <>
                  <Skeleton className="h-3.5 w-24 bg-white/20" />
                  <Skeleton className="mt-1 h-3 w-32 bg-white/15" />
                </>
              ) : (
                <>
                  <span className="truncate text-sm font-semibold text-white">
                    {displayName || ta("account")}
                  </span>

                  {displayEmail ? (
                    <span className="truncate text-xs text-white/60">
                      {displayEmail}
                    </span>
                  ) : null}
                </>
              )}
            </div>

            <ChevronsUpDown className="ml-auto size-4 shrink-0 text-white/60 transition-transform duration-200 group-data-[popup-open]:rotate-180 group-data-[collapsible=icon]:hidden" />
          </button>
        }
      />

      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-64 min-w-64 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl ring-1 ring-foreground/10"
      >
        <DropdownMenuLabel className="space-y-0.5 px-2 py-2">
          <span className="block truncate text-sm font-semibold text-foreground">
            {status === "loading" ? (
              <Skeleton className="h-3.5 w-24" />
            ) : (
              displayName || ta("account")
            )}
          </span>
          {displayEmail ? (
            <span className="block truncate text-xs font-normal text-muted-foreground">
              {displayEmail}
            </span>
          ) : null}
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="my-1.5" />

        <DropdownMenuItem
          render={<Link href="/account/profile" />}
          className={cn(
            "h-9 gap-2.5 rounded-md px-2 text-sm",
            isProfileActive && "bg-accent font-medium text-accent-foreground"
          )}
        >
          <UserRound className="size-4 shrink-0" />
          {ta("profile")}
        </DropdownMenuItem>

        <DropdownMenuItem
          render={<Link href="/account/change-password" />}
          className={cn(
            "h-9 gap-2.5 rounded-md px-2 text-sm",
            isChangePasswordActive &&
              "bg-accent font-medium text-accent-foreground"
          )}
        >
          <KeyRound className="size-4 shrink-0" />
          {ta("change_password")}
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1.5" />

        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onClick={handleLogout}
          className="h-9 gap-2.5 rounded-md px-2 text-sm"
        >
          <LogOut className="size-4 shrink-0" />
          {ta("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
