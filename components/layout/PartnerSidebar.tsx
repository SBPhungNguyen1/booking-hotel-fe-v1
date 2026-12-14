"use client";

import { useState } from "react";
import {
  Bed,
  Building2,
  Calendar,
  ChevronRight,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Settings2,
  Star,
  Warehouse,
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

type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  items?: NavItem[];
};

const navMain: NavItem[] = [
  {
    title: "Overview",
    href: "/partner/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Hotel Operations",
    href: "#",
    icon: Building2,
    items: [
      {
        title: "Hotels",
        href: "/partner/hotels",
        icon: Building2,
      },
      {
        title: "Rooms",
        href: "#",
        icon: Bed,
        items: [
          {
            title: "Rooms List",
            href: "/partner/hotels",
            icon: Bed,
          },
        ],
      },
      {
        title: "Room Inventory",
        href: "#",
        icon: Warehouse,
        items: [
          {
            title: "Manage Inventory",
            href: "/partner/hotels",
            icon: Warehouse,
          },
        ],
      },
    ],
  },
  {
    title: "Reservations",
    href: "#",
    icon: Calendar,
    items: [
      {
        title: "Bookings",
        href: "/partner/bookings",
        icon: Calendar,
      },
    ],
  },
  // {
  //   title: "Finance",
  //   href: "#",
  //   icon: CreditCard,
  //   items: [
  //     {
  //       title: "Payments",
  //       href: "/partner/payments",
  //       icon: CreditCard,
  //     },
  //   ],
  // },
  {
    title: "Engagement",
    href: "#",
    icon: MessageSquare,
    items: [
      {
        title: "Reviews",
        href: "/partner/reviews",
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

            if (subItem.items && subItem.items.length > 0) {
              return (
                <SidebarMenuSubItem key={subItem.href}>
                  <SidebarMenuSubButton
                    isActive={isSubItemActive}
                    onClick={() => {}}
                  >
                    {SubIcon && <SubIcon />}
                    <span>{subItem.title}</span>
                    <ChevronRight className="ml-auto size-4" />
                  </SidebarMenuSubButton>
                  <SidebarMenuSub>
                    {subItem.items.map((nestedItem) => (
                      <SidebarMenuSubItem key={nestedItem.href}>
                        <SidebarMenuSubButton
                          render={<Link href={nestedItem.href} />}
                          isActive={isNavigationItemActive(
                            pathname,
                            nestedItem
                          )}
                          onClick={handleNavigate}
                        >
                          {nestedItem.icon && <nestedItem.icon />}
                          <span>{nestedItem.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </SidebarMenuSubItem>
              );
            }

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

export function PartnerSidebar({ user }: { user?: SidebarUser }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="border-r bg-sidebar"
    >
      <SidebarHeader className="border-b">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Partner Portal"
              render={<Link href="/partner/dashboard" />}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Building2 className="size-4" />
              </div>

              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Partner Portal</span>

                <span className="truncate text-xs text-muted-foreground">
                  Hotel Management Dashboard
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
