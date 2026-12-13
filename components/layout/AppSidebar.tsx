"use client";

import { useState } from "react";
import {
  BookOpen,
  Calendar,
  ChevronRight,
  ChevronsUpDown,
  Command,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Settings,
  Settings2,
  Star,
  Undo2,
  Users,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";

import type { LucideIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import useAuth from "@/features/auth/hooks/use-auth";
import { AuthService } from "@/api/auth-service";

// ============================================================
// Types
// ============================================================

type NavSubItem = {
  title: string;
  href: string;
  icon?: LucideIcon;
};

type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  items?: NavSubItem[];
};

// ============================================================
// Navigation Data
// ============================================================

const navMain: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Admin Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Partner Dashboard",
    href: "/partner/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Booking Management",
    href: "/admin/bookings",
    icon: Calendar,
  },
  {
    title: "Booking Management",
    href: "/partner/bookings",
    icon: Calendar,
  },
  {
    title: "Playground",
    href: "/playground",
    icon: Home,
    items: [
      {
        title: "History",
        href: "/history",
        icon: History,
      },
      {
        title: "Starred",
        href: "/starred",
        icon: Star,
      },
    ],
  },
  {
    title: "Models",
    href: "/models",
    icon: Command,
  },
  {
    title: "Documentation",
    href: "/documentation",
    icon: BookOpen,
  },
  {
    title: "Users",
    href: "/users",
    icon: Users,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

// ============================================================
// User Data
// ============================================================

type SidebarUser = {
  name: string;
  email: string;
};

const defaultUser: SidebarUser = {
  name: "BonKP",
  email: "m@example.com",
};

// ============================================================
// Nav Collapsible Item
// ============================================================

function NavCollapsibleItem({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const isGroupActive =
    item.items?.some(
      (subItem) =>
        pathname === subItem.href || pathname.startsWith(`${subItem.href}/`)
    ) ?? false;

  const [isManuallyOpen, setIsManuallyOpen] = useState(false);

  const open = isGroupActive || isManuallyOpen;

  const handleToggle = () => {
    setIsManuallyOpen((prev) => !prev);
  };

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={item.title}
        isActive={isGroupActive}
        onClick={handleToggle}
      >
        <item.icon />

        <span>{item.title}</span>

        <ChevronRight
          className={cn(
            "ml-auto size-4 transition-transform duration-200",
            open && "rotate-90"
          )}
        />
      </SidebarMenuButton>

      {open && (
        <SidebarMenuSub>
          {item.items?.map((subItem) => {
            const SubIcon = subItem.icon;

            const isSubItemActive =
              pathname === subItem.href ||
              pathname.startsWith(`${subItem.href}/`);

            return (
              <SidebarMenuSubItem key={subItem.href}>
                <SidebarMenuSubButton
                  render={<Link href={subItem.href} />}
                  isActive={isSubItemActive}
                  onClick={handleNavigate}
                >
                  {SubIcon && <SubIcon />}

                  <span>{subItem.title}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            );
          })}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  );
}

// ============================================================
// App Sidebar
// ============================================================

type AppSidebarProps = {
  user?: SidebarUser;
};

export function AppSidebar({ user = defaultUser }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const tRefund = useTranslations("admin_refund");
  const tAdminReview = useTranslations("admin_reviews");
  const tPartnerReview = useTranslations("partner_reviews");

  const navItems: NavItem[] = [
    navMain[0],
    navMain[1],
    navMain[2],
    {
      title: tAdminReview("nav_title"),
      href: "/admin/reviews",
      icon: Star,
    },
    {
      title: tPartnerReview("nav_title"),
      href: "/partner/reviews",
      icon: Star,
    },
    {
      title: tRefund("title"),
      href: "/admin/refunds",
      icon: Undo2,
    },
    ...navMain.slice(3),
  ];

  const { isMobile, setOpenMobile } = useSidebar();

  const { useAuthLogout } = useAuth();
  const { mutate: logout, isPending: isLoggingOut } = useAuthLogout();

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const handleLogout = () => {
    const refreshToken = AuthService.getRefreshToken();

    if (!refreshToken) {
      AuthService.clearTokens();
      router.replace("/login");
      return;
    }

    logout(
      {
        refresh_token: refreshToken,
      },
      {
        onSettled: () => {
          AuthService.clearTokens();
          router.replace("/login");
        },
      }
    );
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon" className="border-r">
      {/* ======================================================
          Sidebar Header
      ====================================================== */}

      <SidebarHeader className="border-b">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="BonKP"
              render={<Link href="/dashboard" />}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                <Command className="size-4" />
              </div>

              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">BonKP</span>

                <span className="truncate text-xs text-muted-foreground">
                  Dream big, work hard, stay focused
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* ======================================================
          Sidebar Content
      ====================================================== */}

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) =>
                item.items ? (
                  <NavCollapsibleItem key={item.href} item={item} />
                ) : (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                      isActive={
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`)
                      }
                      onClick={handleNavigate}
                    >
                      <item.icon />

                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* ======================================================
          Sidebar Footer - User
      ====================================================== */}

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    tooltip={user.name}
                    className="hover:bg-sidebar-accent"
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                      {user.name.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {user.name}
                      </span>

                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>

                    <ChevronsUpDown className="ml-auto size-4" />
                  </SidebarMenuButton>
                }
              />

              <DropdownMenuContent
                side="top"
                align="start"
                className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
              >
                <DropdownMenuItem render={<Link href="/profile" />}>
                  <Settings2 />
                  Profile
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                >
                  <LogOut />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
