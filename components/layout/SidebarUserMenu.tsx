"use client";

import { ChevronsUpDown, LogOut, Settings, Settings2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { isNavigationItemActive } from "@/lib/navigation";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useLogout } from "@/features/auth/hooks/use-auth";
import {
  getUserDisplayName,
  getUserInitials,
} from "@/features/auth/utils/auth-user";

type SidebarUserMenuProps = {
  user?: { name?: string | null; email?: string | null };
};

export function SidebarUserMenu({ user }: SidebarUserMenuProps) {
  const pathname = usePathname();
  const ta = useTranslations("auth_menu");

  const { status, user: sessionUser } = useAuthSession();
  const { logout, isPending: isLoggingOut } = useLogout();

  const displayName = user?.name ?? getUserDisplayName(sessionUser);
  const displayEmail = user?.email ?? sessionUser?.email ?? "";
    const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : getUserInitials(sessionUser);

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
            className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            aria-label={ta("account_menu")}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
              {status === "loading" ? (
                <Skeleton className="size-6 rounded-full" />
              ) : (
                initials
              )}
            </div>

            <div className="grid flex-1 text-left text-sm leading-tight">
              {status === "loading" ? (
                <>
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="mt-1 h-3 w-32" />
                </>
              ) : (
                <>
                  <span className="truncate font-semibold">
                    {displayName || ta("account")}
                  </span>

                  {displayEmail ? (
                    <span className="truncate text-xs text-muted-foreground">
                      {displayEmail}
                    </span>
                  ) : null}
                </>
              )}
            </div>

            <ChevronsUpDown className="ml-auto size-4 shrink-0 transition-transform duration-200" />
          </button>
        }
      />

      <DropdownMenuContent
        side="bottom"
        align="end"
        className="w-64 min-w-64 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
      >
        <DropdownMenuItem
          render={<Link href="/account/profile" />}
          className={cn(
            "text-sm",
            isProfileActive
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : ""
          )}
        >
          <Settings2 className="size-4 shrink-0" />
          {ta("profile")}
        </DropdownMenuItem>

        <DropdownMenuItem
          render={<Link href="/account/change-password" />}
          className={cn(
            "text-sm",
            isChangePasswordActive
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : ""
          )}
        >
          <Settings className="size-4 shrink-0" />
          {ta("change_password")}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onClick={handleLogout}
          className="text-sm"
        >
          <LogOut className="size-4 shrink-0" />
          {ta("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
