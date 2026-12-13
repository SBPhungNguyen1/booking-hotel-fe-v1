"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardSkeleton from "@/features/dashboard/components/DashboardSkeleton";
import DashboardErrorState from "@/features/dashboard/components/DashboardErrorState";
import DashboardEmptyState from "@/features/dashboard/components/DashboardEmptyState";
import { usePartnerDashboard } from "@/features/dashboard/hooks/use-dashboard";
import type { PartnerDashboardQuery } from "@/features/dashboard/types/partner-dashboard.type";
import PartnerDashboardFilters from "./PartnerDashboardFilters";
import PartnerDashboardOverview from "./PartnerDashboardOverview";
import PartnerDashboardCharts from "./PartnerDashboardCharts";
import PartnerDashboardRecentActivity from "./PartnerDashboardRecentActivity";

export default function PartnerDashboardPage() {
  const t = useTranslations("partner_dashboard");

  const [filters, setFilters] = useState<PartnerDashboardQuery>({});

  const { data, isLoading, isFetching, isError, refetch } =
    usePartnerDashboard(filters);
  const partnerData = data?.data;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("description")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          {t("refresh")}
        </Button>
      </div>

      <PartnerDashboardFilters
        onApply={(nextFilters) => setFilters(nextFilters)}
        onClear={() => setFilters({})}
      />

      {isError && !partnerData ? (
        <DashboardErrorState
          message={t("load_error")}
          onRetry={() => void refetch()}
        />
      ) : !partnerData ? (
        <DashboardEmptyState
          title={t("empty_title")}
          description={t("empty_description")}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {t("refresh")}
            </Button>
          }
        />
      ) : (
        <>
          <PartnerDashboardOverview data={partnerData} />
          <PartnerDashboardCharts data={partnerData} />
          <PartnerDashboardRecentActivity data={partnerData} />
        </>
      )}
    </div>
  );
}
