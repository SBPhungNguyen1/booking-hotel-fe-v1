"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/table/DataTable";
import { Skeleton } from "@/components/ui/skeleton";

import useHotel from "@/features/hotels/hooks/use-hotel";
import { HotelPartnerQuery } from "@/features/hotels/types/hotel.type";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";

import { usePartnerBooking } from "../hooks/use-partner-booking";
import { PartnerBookingQuery } from "../types/partner-booking.type";
import PartnerBookingCancelDialog from "./PartnerBookingCancelDialog";
import PartnerBookingFilters from "./PartnerBookingFilters";
import { getPartnerBookingListColumns } from "./columns";

const PAGE_LIMIT = 10;

const HOTELS_OPTIONS_QUERY: HotelPartnerQuery = (() => {
  const query = new HotelPartnerQuery();
  query.page = 1;
  query.limit = 100;
  query.sort_by = "created_at";
  query.sort_order = "DESC";
  return query;
})();

export default function PartnerBookingPage() {
  const t = useTranslations("partner_booking");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_LIMIT);
  const [filters, setFilters] = useState<Partial<PartnerBookingQuery>>({});

  const [cancelTarget, setCancelTarget] =
    useState<BookingCreateData | null>(null);

  const query = useMemo<PartnerBookingQuery>(() => {
    const partnerQuery = new PartnerBookingQuery();
    partnerQuery.page = page;
    partnerQuery.limit = limit;
    partnerQuery.sort_by = "created_at";
    partnerQuery.sort_order = "DESC";

    if (filters.booking_code) partnerQuery.booking_code = filters.booking_code;
    if (filters.status) partnerQuery.status = filters.status;
    if (filters.payment_status)
      partnerQuery.payment_status = filters.payment_status;
    if (filters.hotel_id) partnerQuery.hotel_id = filters.hotel_id;
    if (filters.check_in_from)
      partnerQuery.check_in_from = filters.check_in_from;
    if (filters.check_in_to) partnerQuery.check_in_to = filters.check_in_to;

    return partnerQuery;
  }, [filters, page, limit]);

  const { usePartnerBookingList } = usePartnerBooking();
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = usePartnerBookingList(query);

  const { useHotelPartnerList } = useHotel();
  const { data: hotelsData, isLoading: isHotelsLoading } =
    useHotelPartnerList(HOTELS_OPTIONS_QUERY);

  const hotels = useMemo(
    () =>
      (hotelsData?.data?.items ?? []).map((hotel) => ({
        id: hotel.id,
        name: hotel.name,
      })),
    [hotelsData]
  );

  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  const columns = useMemo(
    () =>
      getPartnerBookingListColumns({
        t,
        locale,
        onView: (booking) => router.push(`/partner/bookings/${booking.id}`),
        onCancel: (booking) => setCancelTarget(booking),
      }),
    [t, locale, router]
  );

  const handleApplyFilters = (
    nextFilters: Partial<PartnerBookingQuery>
  ) => {
    setFilters(nextFilters);
    setPage(1);
  };

  const handleClearFilters = () => {
    setFilters({});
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
          {t("subtitle")}
        </p>
      </div>

      <PartnerBookingFilters
        hotels={hotels}
        hotelsLoading={isHotelsLoading}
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
          onPageChange={setPage}
          onLimitChange={(newLimit) => {
            setLimit(newLimit);
            setPage(1);
          }}
          loading={isLoading || isFetching}
          allowAdd={false}
          allowDelete={false}
        />
      </div>

      {cancelTarget && (
        <PartnerBookingCancelDialog
          booking={cancelTarget}
          open
          onOpenChange={(open) => {
            if (!open) setCancelTarget(null);
          }}
        />
      )}
    </div>
  );
}
