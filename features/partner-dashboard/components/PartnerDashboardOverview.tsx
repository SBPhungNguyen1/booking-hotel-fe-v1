"use client";

import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Hotel,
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
} from "@/features/partner-dashboard/utils/partner-dashboard-formatters";
import type { PartnerDashboardData } from "@/features/dashboard/types/partner-dashboard.type";

type PartnerDashboardOverviewProps = {
  data: PartnerDashboardData;
};

type StatCardConfig = {
  title: string;
  value: string;
  icon: LucideIcon;
};

export default function PartnerDashboardOverview({
  data,
}: PartnerDashboardOverviewProps) {
  const t = useTranslations("partner_dashboard");

  const overview = data?.overview;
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

  const cards: StatCardConfig[] = [
    {
      title: t("kpi.total_hotels"),
      value: formatCount(overview?.total_hotels ?? 0),
      icon: Hotel,
    },
    {
      title: t("kpi.active_hotels"),
      value: formatCount(overview?.active_hotels ?? 0),
      icon: BadgeCheck,
    },
    {
      title: t("kpi.total_bookings"),
      value: formatCount(overview?.total_bookings ?? 0),
      icon: CalendarDays,
    },
    {
      title: t("kpi.period_bookings"),
      value: formatCount(overview?.period_bookings ?? 0),
      icon: CalendarDays,
    },
    {
      title: t("kpi.pending_bookings"),
      value: formatCount(overview?.pending_bookings ?? 0),
      icon: Clock,
    },
    {
      title: t("kpi.confirmed_bookings"),
      value: formatCount(overview?.confirmed_bookings ?? 0),
      icon: CheckCircle2,
    },
    {
      title: t("kpi.completed_bookings"),
      value: formatCount(overview?.completed_bookings ?? 0),
      icon: CheckCircle2,
    },
    {
      title: t("kpi.cancelled_bookings"),
      value: formatCount(overview?.cancelled_bookings ?? 0),
      icon: XCircle,
    },
    {
      title: t("kpi.period_successful_payments"),
      value: formatCount(overview?.period_successful_payments ?? 0),
      icon: CreditCard,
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
