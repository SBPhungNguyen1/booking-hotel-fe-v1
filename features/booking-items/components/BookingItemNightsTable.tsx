"use client";

import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { formatBookingMoney } from "@/features/bookings/utils/booking-format";
import type { BookingNightItem } from "@/features/bookings/types/booking.type";
import { formatAvailabilityDateShort } from "@/features/room-availability/utils/room-availability-format";

import { useBookingItem } from "../hooks/use-booking-item";

interface BookingItemNightsTableProps {
  bookingId: string;
  itemId: string;
  currency?: string;
  initialNights?: BookingNightItem[];
}

export default function BookingItemNightsTable({
  bookingId,
  itemId,
  currency,
  initialNights,
}: BookingItemNightsTableProps) {
  const t = useTranslations("booking_items");
  const tc = useTranslations("common");
  const locale = useLocale();

  const { useBookingItemNights } = useBookingItem();
  const { data, isLoading, isError, refetch } = useBookingItemNights(
    bookingId,
    itemId
  );

  const nights = data?.data ?? initialNights ?? [];

  if (isLoading && nights.length === 0) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  }

  if (isError && nights.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#f3c2c6] bg-[#fff5f6] px-3 py-2.5 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
        <span className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {t("nights_load_error")}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea]"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {tc("actions.retry")}
        </Button>
      </div>
    );
  }

  if (nights.length === 0) {
    return (
      <p className="text-sm text-[#595959] dark:text-gray-400">
        {t("empty_nights")}
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-[4px] border border-[#e7e7e7] dark:border-white/10">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("stay_date")}</TableHead>
            <TableHead>{t("unit_price")}</TableHead>
            <TableHead>{t("quantity")}</TableHead>
            <TableHead className="text-right">{t("subtotal")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {nights.map((night) => (
            <TableRow key={night.id}>
              <TableCell className="font-medium whitespace-nowrap">
                {formatAvailabilityDateShort(night.stay_date, locale)}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatBookingMoney(night.unit_price, currency)}
              </TableCell>
              <TableCell>{night.quantity}</TableCell>
              <TableCell className="text-right font-semibold whitespace-nowrap">
                {formatBookingMoney(night.subtotal, currency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
