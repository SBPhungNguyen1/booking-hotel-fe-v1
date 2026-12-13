"use client";

import {
  Building2,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Hotel,
  Users,
  UserCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import DashboardSection from "@/features/dashboard/components/DashboardSection";
import DashboardStatCard from "@/features/dashboard/components/DashboardStatCard";
import {
  formatCount,
  formatRevenueTotal,
  sumRevenueAmounts,
} from "@/features/admin-dashboard/utils/admin-dashboard-formatters";
import type { AdminDashboardData } from "@/features/dashboard/types/admin-dashboard.type";

type AdminDashboardOverviewProps = {
  data: AdminDashboardData;
};

type StatCardConfig = {
  title: string;
  value: string;
  icon: LucideIcon;
};

export default function AdminDashboardOverview({
  data,
}: AdminDashboardOverviewProps) {
  const t = useTranslations("admin_dashboard");

  const overview = data?.overview;
  const bookingsByStatus = data?.bookings?.by_status ?? [];

  const countFor = (status: string): number =>
    bookingsByStatus.find((item) => item.status === status)?.count ?? 0;

  const cards: StatCardConfig[] = [
    {
      title: t("kpi.total_users"),
      value: formatCount(overview?.total_users ?? 0),
      icon: Users,
    },
    {
      title: t("kpi.total_customers"),
      value: formatCount(overview?.total_customers ?? 0),
      icon: UserCheck,
    },
    {
      title: t("kpi.total_partners"),
      value: formatCount(overview?.total_partners ?? 0),
      icon: Building2,
    },
    {
      title: t("kpi.total_hotels"),
      value: formatCount(overview?.total_hotels ?? 0),
      icon: Hotel,
    },
    {
      title: t("kpi.total_bookings"),
      value: formatCount(overview?.total_bookings ?? 0),
      icon: CalendarDays,
    },
    {
      title: t("kpi.period_bookings"),
      value: formatCount(overview?.period_bookings ?? 0),
      icon: CalendarRange,
    },
    {
      title: t("kpi.pending_bookings"),
      value: formatCount(countFor("PENDING")),
      icon: Clock,
    },
    {
      title: t("kpi.confirmed_bookings"),
      value: formatCount(countFor("CONFIRMED")),
      icon: CheckCircle2,
    },
    {
      title: t("kpi.completed_bookings"),
      value: formatCount(countFor("COMPLETED")),
      icon: CheckCircle2,
    },
    {
      title: t("kpi.cancelled_bookings"),
      value: formatCount(countFor("CANCELLED")),
      icon: XCircle,
    },
    {
      title: t("kpi.period_successful_payments"),
      value: formatCount(overview?.period_successful_payments ?? 0),
      icon: CreditCard,
    },
  ];

  const revenueTotals = sumRevenueAmounts(data?.overview?.period_revenue);
  const revenueCards: StatCardConfig[] =
    revenueTotals.length > 0
      ? revenueTotals.map((total) => ({
          title: `${t("kpi.revenue")} (${total.currency})`,
          value: formatRevenueTotal(total),
          icon: DollarSign,
        }))
      : [
          {
            title: t("kpi.revenue"),
            value: t("not_available"),
            icon: DollarSign,
          },
        ];

  return (
    <DashboardSection title={t("section_overview")}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <DashboardStatCard
            key={card.title}
            title={card.title}
            value={card.value}
            icon={card.icon}
          />
        ))}
        {revenueCards.map((card) => (
          <DashboardStatCard
            key={card.title}
            title={card.title}
            value={card.value}
            icon={card.icon}
          />
        ))}
      </div>
    </DashboardSection>
  );
}
