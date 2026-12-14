"use client";

import {
  Calendar,
  CalendarX2,
  CreditCard,
  Handshake,
  Hotel,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  Settings2,
  Sparkles,
  Star,
  Tags,
  Undo2,
  UserRound,
  Users,
} from "lucide-react";

import type { DashboardNavItem } from "./DashboardSidebar";
import { DashboardSidebar } from "./DashboardSidebar";

type SidebarUser = {
  name: string;
  email: string;
};

const navMain: DashboardNavItem[] = [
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
        icon: Handshake,
      },
      {
        title: "Hotels",
        href: "/admin/hotels",
        icon: Hotel,
      },
      {
        title: "Categories",
        href: "/admin/categories",
        icon: Tags,
      },
      {
        title: "Amenities",
        href: "/admin/amenities",
        icon: Sparkles,
      },
      {
        title: "Cancellation Policies",
        href: "/admin/cancellation-policies",
        icon: CalendarX2,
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
      // {
      //   title: "Payments",
      //   href: "/admin/payments",
      //   icon: CreditCard,
      // },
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
        icon: UserRound,
      },
      {
        title: "Change Password",
        href: "/account/change-password",
        icon: KeyRound,
      },
    ],
  },
];

export function AdminSidebar({ user }: { user?: SidebarUser }) {
  return (
    <DashboardSidebar
      navMain={navMain}
      homeHref="/admin/dashboard"
      portalLabel="Admin Panel"
      user={user}
    />
  );
}
