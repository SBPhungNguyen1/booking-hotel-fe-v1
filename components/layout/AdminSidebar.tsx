"use client";

import { useState } from "react";
import {
  BookOpen,
  Building2,
  Calendar,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  RefreshCw,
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

import { cn } from "@/lib/utils";
import { isNavigationItemActive } from "@/lib/navigation";
import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { SidebarUserMenu } from "./SidebarUserMenu";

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

const navMain: NavItem[] = [
  {
    title: "Overview",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Management",
    href: "#",
    icon: Users,
    items: [
      {
        title: "Users",
        href: "/admin/users",
        icon: Users,
      },
      {
        title: "Partners",
        href: "/admin/partners",
        icon: Building2,
      },
      {
        title: "Hotels",
        href: "/admin/hotels",
        icon: Building2,
      },
      {
        title: "Categories",
        href: "/admin/categories",
        icon: BookOpen,
      },
      {
        title: "Amenities",
        href: "/admin/amenities",
        icon: Settings,
      },
      {
        title: "Cancellation Policies",
        href: "/admin/cancellation-policies",
        icon: RefreshCw,
      },
    ],
  },
  {
    title: "Finance",
    href: "#",
    icon: CreditCard,
    items: [
      {
        title: "Bookings",
        href: "/admin/bookings",
        icon: Calendar,
      },
      {
        title: "Payments",
        href: "/admin/payments",
        icon: CreditCard,
      },
      {
        title: "Refunds",
        href: "/admin/refunds",
        icon: Undo2,
      },
    ],
  },
  {
    title: "Engagement",
    href: "#",
    icon: MessageSquare,
    items: [
      {
        title: "Reviews",
        href: "/admin/reviews",
        icon: Star,
      },
    ],
  },
  {
    title: "Account",
    href: "#",
    icon: Settings2,
    items: [
      {
        title: "Profile",
        href: "/account/profile",
        icon: Settings2,
      },
      {
        title: "Change Password",
        href: "/account/change-password",
        icon: Settings,
      },
    ],
  },
];

type SidebarUser = {
  name: string;
  email: string;
};

function NavCollapsibleItem({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const isGroupActive = isNavigationItemActive(pathname, item);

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

      {open && item.items && (
        <SidebarMenuSub>
          {item.items.map((subItem) => {
            const SubIcon = subItem.icon;

            const isSubItemActive = isNavigationItemActive(pathname, subItem);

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

export function AdminSidebar({ user }: { user?: SidebarUser }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon" className="border-r bg-sidebar">
      <SidebarHeader className="border-b">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Admin Panel"
              render={<Link href="/admin/dashboard" />}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <LayoutDashboard className="size-4" />
              </div>

              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Admin Panel</span>

                <span className="truncate text-xs text-muted-foreground">
                  Hotel Booking Administration
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.map((item) =>
                item.items ? (
                  <NavCollapsibleItem key={item.href} item={item} />
                ) : (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                      isActive={isNavigationItemActive(pathname, item)}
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

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarUserMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}