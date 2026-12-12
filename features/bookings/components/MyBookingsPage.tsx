"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  CalendarDays,
  CalendarX2,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  Users,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { formatAvailabilityDate, getStayNights } from "@/features/room-availability/utils/room-availability-format";

import { BookingMyQuery, type BookingCreateData } from "../types/booking.type";
import { useBooking } from "../hooks/use-booking";
import { formatBookingMoney } from "../utils/booking-format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "./BookingStatusBadges";

const PAGE_LIMIT = 10;

const BOOKING_STATUS_OPTIONS = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "EXPIRED",
] as const;

const PAYMENT_STATUS_OPTIONS = [
  "PENDING",
  "SUCCESS",
  "FAILED",
  "REFUNDED",
] as const;

interface BookingFilterState {
  status: string;
  paymentStatus: string;
  bookingCode: string;
  checkInFrom: string;
  checkInTo: string;
}

const EMPTY_FILTERS: BookingFilterState = {
  status: "",
  paymentStatus: "",
  bookingCode: "",
  checkInFrom: "",
  checkInTo: "",
};

const roomSummaryLabel = (
  booking: BookingCreateData,
  moreLabel: (count: number) => string
): string => {
  const first = booking.items?.[0];
  if (!first) return "";

  const base = `${first.room_name_snapshot} × ${first.quantity}`;
  const extra = (booking.items.length ?? 0) - 1;

  return extra > 0 ? `${base} · ${moreLabel(extra)}` : base;
};

export default function MyBookingsPage() {
  const t = useTranslations("customer_booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const [draft, setDraft] = useState<BookingFilterState>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<BookingFilterState>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const query = useMemo(() => {
    const bookingQuery = new BookingMyQuery();
    bookingQuery.page = page;
    bookingQuery.limit = PAGE_LIMIT;
    bookingQuery.sort_by = "created_at";
    bookingQuery.sort_order = "DESC";

    if (applied.status) bookingQuery.status = applied.status;
    if (applied.paymentStatus) {
      bookingQuery.payment_status = applied.paymentStatus;
    }
    if (applied.bookingCode.trim()) {
      bookingQuery.booking_code = applied.bookingCode.trim();
    }
    if (applied.checkInFrom) bookingQuery.check_in_from = applied.checkInFrom;
    if (applied.checkInTo) bookingQuery.check_in_to = applied.checkInTo;

    return bookingQuery;
  }, [applied, page]);

  const { useBookingMy } = useBooking();
  const { data, isLoading, isFetching, isError, refetch } = useBookingMy(query);

  const bookings = data?.data.items ?? [];
  const meta = data?.data.meta;
  const totalPages = meta?.total_pages ?? 1;
  const currentPage = meta?.page ?? page;

  const isRangeInvalid = Boolean(
    draft.checkInFrom && draft.checkInTo && draft.checkInFrom > draft.checkInTo
  );
  const hasActiveFilters =
    draft.status ||
    draft.paymentStatus ||
    draft.bookingCode ||
    draft.checkInFrom ||
    draft.checkInTo ||
    applied.status ||
    applied.paymentStatus ||
    applied.bookingCode ||
    applied.checkInFrom ||
    applied.checkInTo;

  const handleApply = () => {
    if (isRangeInvalid) return;
    setApplied(draft);
    setPage(1);
  };

  const handleClear = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setPage(1);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <div>
        <h1 className="text-2xl font-bold text-[#003580] dark:text-white">
          {t("list.title")}
        </h1>
        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("list.subtitle")}
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#003580] dark:text-white">
          <Filter className="h-4 w-4 text-[#0071c2]" />
          {t("list.filters_title")}
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1.5">
            <Label htmlFor="my-bookings-status">{t("list.filter_status")}</Label>
            <Select
              value={draft.status || "ALL"}
              onValueChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  status: value === "ALL" ? "" : value ?? "",
                }))
              }
            >
              <SelectTrigger id="my-bookings-status" className="h-11 w-full bg-white dark:bg-[#252b36]">
                <SelectValue>
                  {draft.status
                    ? t(`status.${draft.status}`)
                    : t("list.all_statuses")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">{t("list.all_statuses")}</SelectItem>
                {BOOKING_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="my-bookings-payment-status">
              {t("list.filter_payment_status")}
            </Label>
            <Select
              value={draft.paymentStatus || "ALL"}
              onValueChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  paymentStatus: value === "ALL" ? "" : value ?? "",
                }))
              }
            >
              <SelectTrigger id="my-bookings-payment-status" className="h-11 w-full bg-white dark:bg-[#252b36]">
                <SelectValue>
                  {draft.paymentStatus
                    ? t(`payment_status.${draft.paymentStatus}`)
                    : t("list.all_payment_statuses")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  {t("list.all_payment_statuses")}
                </SelectItem>
                {PAYMENT_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`payment_status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="my-bookings-code">
              {t("list.filter_booking_code")}
            </Label>
            <Input
              id="my-bookings-code"
              type="text"
              value={draft.bookingCode}
              placeholder={t("list.booking_code_placeholder")}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, bookingCode: event.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="my-bookings-from">{t("list.check_in_from")}</Label>
            <Input
              id="my-bookings-from"
              type="date"
              value={draft.checkInFrom}
              max={draft.checkInTo || undefined}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, checkInFrom: event.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="my-bookings-to">{t("list.check_in_to")}</Label>
            <Input
              id="my-bookings-to"
              type="date"
              value={draft.checkInTo}
              min={draft.checkInFrom || undefined}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, checkInTo: event.target.value }))
              }
            />
          </div>
        </div>

        {isRangeInvalid && (
          <p className="mt-2 text-xs font-medium text-destructive">
            {t("list.invalid_range")}
          </p>
        )}

        <div className="mt-4 flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={handleClear}
            disabled={!hasActiveFilters}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <X className="mr-2 h-4 w-4" />
            {tc("filters.clear")}
          </Button>

          <Button
            type="button"
            onClick={handleApply}
            disabled={isRangeInvalid}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {t("list.apply_filters")}
          </Button>
        </div>
      </section>

      {/* Results */}
      {isError ? (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {t("list.load_error")}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-36 w-full" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <CalendarX2 className="h-8 w-8" />
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
              {t("list.empty_title")}
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
              {hasActiveFilters
                ? t("list.empty_filtered_description")
                : t("list.empty_description")}
            </p>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="mt-2 border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
            >
              <X className="mr-2 h-4 w-4" />
              {tc("filters.clear")}
            </Button>
          )}
        </div>
      ) : (
        <>
          <div
            className={`space-y-3 ${isFetching ? "opacity-60" : ""}`}
            aria-busy={isFetching}
          >
            {bookings.map((booking) => {
              const nights = getStayNights(
                booking.check_in_date,
                booking.check_out_date
              );
              const hotelName = booking.hotels?.[0]?.name;

              return (
                <article
                  key={booking.id}
                  className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/customer/bookings/${booking.id}`}
                        className="font-mono text-base font-bold text-[#0071c2] hover:underline"
                      >
                        {booking.booking_code}
                      </Link>

                      {hotelName && (
                        <p className="mt-0.5 truncate text-sm font-medium text-[#262626] dark:text-gray-200">
                          {hotelName}
                        </p>
                      )}

                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#595959] dark:text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-[#0071c2]" />
                          {formatAvailabilityDate(booking.check_in_date, locale)}{" "}
                          →{" "}
                          {formatAvailabilityDate(booking.check_out_date, locale)}
                          {nights > 0 && (
                            <> · {t("quote.nights_count", { count: nights })}</>
                          )}
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#0071c2]" />
                          {t("quote.guests_summary", {
                            adults: booking.adults,
                            children: booking.children,
                          })}
                        </span>

                        <span>
                          {roomSummaryLabel(booking, (count) =>
                            t("list.more_rooms", { count })
                          )}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <BookingStatusBadge status={booking.status} />
                      {booking.payment_status && (
                        <PaymentStatusBadge status={booking.payment_status} />
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e7e7] pt-3 dark:border-white/10">
                    <p className="text-base font-bold text-[#003580] dark:text-white">
                      {formatBookingMoney(
                        booking.total_amount,
                        booking.currency
                      )}
                    </p>

                    <Button
                      nativeButton={false}
                      render={<Link href={`/customer/bookings/${booking.id}`} />}
                      variant="outline"
                      size="sm"
                      className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
                    >
                      {t("list.view_details")}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>

          {meta && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#595959] dark:text-gray-400">
                {t("list.total_bookings", { count: meta.total })}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1 || isFetching}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  {t("list.previous")}
                </Button>

                <span className="text-sm text-[#595959] dark:text-gray-400">
                  {t("list.page_of", {
                    page: currentPage,
                    totalPages,
                  })}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages || isFetching}
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                >
                  {t("list.next")}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
