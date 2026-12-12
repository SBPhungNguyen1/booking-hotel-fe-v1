"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/table/DataTable";
import { Skeleton } from "@/components/ui/skeleton";

import { useAdminBooking } from "@/features/admin-bookings/hooks/use-admin-booking";
import { AdminBookingQuery } from "@/features/admin-bookings/types/admin-booking.type";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";

import AdminBookingFilters from "../booking-filters/AdminBookingFilters";
import AdminBookingUpdateStatusDialog from "../booking-status/AdminBookingUpdateStatusDialog";
import { getAdminBookingListColumns } from "./columns";

const PAGE_LIMIT = 10;

export default function AdminBookingPage() {
  const t = useTranslations("admin_booking");
  const tc = useTranslations("common");
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_LIMIT);
  const [filters, setFilters] = useState<Partial<AdminBookingQuery>>({});

  const [statusTarget, setStatusTarget] =
    useState<{ booking: BookingCreateData; open: boolean } | null>(null);

  const query = useMemo<AdminBookingQuery>(() => {
    const adminQuery = new AdminBookingQuery();
    adminQuery.page = page;
    adminQuery.limit = limit;
    adminQuery.sort_by = "created_at";
    adminQuery.sort_order = "DESC";

    if (filters.booking_code) adminQuery.booking_code = filters.booking_code;
    if (filters.status) adminQuery.status = filters.status;
    if (filters.payment_status)
      adminQuery.payment_status = filters.payment_status;
    if (filters.customer_id) adminQuery.customer_id = filters.customer_id;
    if (filters.hotel_id) adminQuery.hotel_id = filters.hotel_id;
    if (filters.partner_id) adminQuery.partner_id = filters.partner_id;
    if (filters.check_in_from) adminQuery.check_in_from = filters.check_in_from;
    if (filters.check_in_to) adminQuery.check_in_to = filters.check_in_to;
    if (filters.check_out_from)
      adminQuery.check_out_from = filters.check_out_from;
    if (filters.check_out_to) adminQuery.check_out_to = filters.check_out_to;
    if (filters.created_from) adminQuery.created_from = filters.created_from;
    if (filters.created_to) adminQuery.created_to = filters.created_to;

    return adminQuery;
  }, [filters, page, limit]);

  const { useAdminBookingList } = useAdminBooking();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminBookingList(query);

  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  const columns = useMemo(
    () =>
      getAdminBookingListColumns({
        t,
        tList: t,
        onView: (booking) => router.push(`/admin/bookings/${booking.id}`),
        onUpdateStatus: (booking) =>
          setStatusTarget({ booking, open: true }),
      }),
    [t, router]
  );

  const handleApplyFilters = (nextFilters: Partial<AdminBookingQuery>) => {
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
      <div>
        <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
          {t("title")}
        </h1>

        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("description")}
        </p>
      </div>

      <AdminBookingFilters
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<BookingCreateData>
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

      {statusTarget && (
        <AdminBookingUpdateStatusDialog
          booking={statusTarget.booking}
          open={statusTarget.open}
          onOpenChange={(open) =>
            setStatusTarget((prev) =>
              prev ? { ...prev, open } : null
            )
          }
        />
      )}
    </div>
  );
}
