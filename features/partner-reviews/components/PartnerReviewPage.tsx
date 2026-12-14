"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Building2,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable } from "@/components/table/DataTable";

import useHotel from "@/features/hotels/hooks/use-hotel";
import { HotelPartnerQuery } from "@/features/hotels/types/hotel.type";
import type { ReviewData } from "@/features/reviews/types/review.type";

import { usePartnerReview } from "../hooks/use-partner-review";
import type { PartnerHotelReviewQuery } from "../types/partner-review.type";
import PartnerReviewDetailDialog from "./PartnerReviewDetailDialog";
import PartnerReviewFilters from "./PartnerReviewFilters";
import { getPartnerReviewListColumns } from "./columns";

const PAGE_LIMIT = 10;

const PARTNER_HOTELS_QUERY = (() => {
  const query = new HotelPartnerQuery();
  query.page = 1;
  query.limit = 100;
  query.sort_by = "created_at";
  query.sort_order = "DESC";

  return query;
})();

export default function PartnerReviewPage() {
  const t = useTranslations("partner_reviews");
  const tc = useTranslations("common");
  const locale = useLocale();

  const { useHotelPartnerList } = useHotel();
  const {
    data: hotelsData,
    isLoading: isHotelsLoading,
    isError: isHotelsError,
    refetch: refetchHotels,
  } = useHotelPartnerList(PARTNER_HOTELS_QUERY);

  const hotels = useMemo(() => hotelsData?.data?.items ?? [], [hotelsData]);

  const [selectedHotelId, setSelectedHotelId] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_LIMIT);
  const [filters, setFilters] = useState<Partial<PartnerHotelReviewQuery>>({});
  const [detailReviewId, setDetailReviewId] = useState<string | null>(null);

  const hotelId = selectedHotelId || hotels[0]?.id || "";

  const query = useMemo<PartnerHotelReviewQuery>(
    () => ({
      page,
      limit,
      sort_by: "created_at",
      sort_order: "DESC",
      ...(filters.rating ? { rating: filters.rating } : {}),
      ...(filters.search ? { search: filters.search } : {}),
    }),
    [filters, limit, page]
  );

  const { usePartnerHotelReviews } = usePartnerReview();
  const { data, isLoading, isFetching, isError, refetch } =
    usePartnerHotelReviews(hotelId, query);

  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  const columns = useMemo(
    () =>
      getPartnerReviewListColumns({
        t,
        locale,
        onView: (review) => setDetailReviewId(review.id),
      }),
    [t, locale]
  );

  const handleApplyFilters = useCallback(
    (nextFilters: Partial<PartnerHotelReviewQuery>) => {
      setFilters(nextFilters);
      setPage(1);
    },
    []
  );

  const handleClearFilters = useCallback(() => {
    setFilters({});
    setPage(1);
  }, []);

  if (isHotelsLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-72 w-full" />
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

      {isHotelsError ? (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("hotels_load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetchHotels()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      ) : hotels.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <Building2 className="h-8 w-8" />
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
              {t("no_hotels_title")}
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
              {t("no_hotels_description")}
            </p>
          </div>

          <Button
            nativeButton={false}
            render={<Link href="/partner/hotels" />}
            className="mt-2 bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {t("manage_hotels")}
          </Button>
        </div>
      ) : (
        <>
          <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full space-y-1.5 sm:max-w-md">
                <Label htmlFor="partner-reviews-hotel">
                  {t("select_hotel")}
                </Label>
                <Select
                  value={hotelId}
                  onValueChange={(value) => {
                    setSelectedHotelId(value ?? "");
                    setPage(1);
                  }}
                >
                  <SelectTrigger
                    id="partner-reviews-hotel"
                    className="h-11 w-full bg-white dark:bg-[#252b36]"
                  >
                    <SelectValue placeholder={t("select_hotel_placeholder")}>
                      {hotels.find((hotel) => hotel.id === hotelId)?.name}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {hotels.map((hotel) => (
                      <SelectItem key={hotel.id} value={hotel.id}>
                        {hotel.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => void refetch()}
                disabled={!hotelId || isFetching}
                aria-busy={isFetching}
                className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                />
                {t("refresh")}
              </Button>
            </div>
          </section>

          {hotelId ? (
            <>
              <PartnerReviewFilters
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
              />

              {isError ? (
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
              ) : (
                <div className="w-full min-w-0 overflow-hidden">
                  <DataTable<ReviewData>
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
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                <MessageSquare className="h-8 w-8" />
              </div>

              <div>
                <h2 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
                  {t("no_hotel_selected_title")}
                </h2>
                <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
                  {t("no_hotel_selected_description")}
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {detailReviewId && (
        <PartnerReviewDetailDialog
          reviewId={detailReviewId}
          open
          onOpenChange={(open) => {
            if (!open) setDetailReviewId(null);
          }}
        />
      )}
    </div>
  );
}
