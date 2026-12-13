"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/table/DataTable";
import { Skeleton } from "@/components/ui/skeleton";

import { useRefund } from "../../../hooks/use-refund";
import type { RefundData, RefundQuery } from "../../../types/refund.type";
import AdminRefundFilters from "../refund-filters/AdminRefundFilters";
import { getAdminRefundListColumns } from "./columns";

const PAGE_LIMIT = 10;

export default function AdminRefundPage() {
  const t = useTranslations("admin_refund");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_LIMIT);
  const [filters, setFilters] = useState<Partial<RefundQuery>>({});

  const query = useMemo<RefundQuery>(
    () => ({
      page,
      limit,
      sort_by: "created_at",
      sort_order: "DESC",
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.payment_id ? { payment_id: filters.payment_id } : {}),
      ...(filters.booking_id ? { booking_id: filters.booking_id } : {}),
    }),
    [filters, page, limit]
  );

  const { useRefundList } = useRefund();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useRefundList(query);

  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  const columns = useMemo(
    () =>
      getAdminRefundListColumns({
        t,
        locale,
        onView: (refund) => router.push(`/admin/refunds/${refund.id}`),
      }),
    [t, locale, router]
  );

  const handleApplyFilters = (nextFilters: Partial<RefundQuery>) => {
    setFilters(nextFilters);
    setPage(1);
  };

  const handleClearFilters = () => {
    setFilters({});
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t("load_error")}</span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {tc("actions.retry")}
        </Button>
      </div>
    );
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
          onClick={() => void refetch()}
          disabled={isFetching}
          aria-busy={isFetching}
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          {t("refresh")}
        </Button>
      </div>

      <AdminRefundFilters
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<RefundData>
          columns={columns}
          data={rows}
          page={page}
          limit={limit}
          total={total}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          loading={isLoading || isFetching}
          allowAdd={false}
          allowDelete={false}
        />
      </div>
    </div>
  );
}
