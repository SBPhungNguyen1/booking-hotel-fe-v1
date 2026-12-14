"use client";

import {
  BedDouble,
  Building2,
  Calendar,
  CalendarRange,
  Hotel,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  Settings2,
  Star,
  UserRound,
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
    href: "/partner/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Hotel Operations",
    href: "/partner/hotels",
    icon: Building2,
  },
  {
    title: "Reservations",
    href: "/partner/bookings",
    icon: Calendar,
  },
  {
    title: "Reviews",
    href: "/partner/reviews",
    icon: MessageSquare,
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

export function PartnerSidebar({ user }: { user?: SidebarUser }) {
  return (
    <DashboardSidebar
      navMain={navMain}
      homeHref="/partner/dashboard"
      portalLabel="Partner Portal"
      user={user}
    />
  );
}
