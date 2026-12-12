"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, BedDouble, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import type { BookingItem } from "@/features/bookings/types/booking.type";

import { useBookingItem } from "../hooks/use-booking-item";
import BookingItemCard from "./BookingItemCard";

interface BookingItemsSectionProps {
  bookingId: string;
  currency?: string;
  initialItems?: BookingItem[];
  title?: string;
}

export default function BookingItemsSection({
  bookingId,
  currency,
  initialItems,
  title,
}: BookingItemsSectionProps) {
  const t = useTranslations("booking_items");
  const tc = useTranslations("common");

  const { useBookingItems } = useBookingItem();
  const { data, isLoading, isError, refetch } = useBookingItems(bookingId);

  const items: BookingItem[] = data?.data ?? initialItems ?? [];

  let content: ReactNode;

  if (isLoading && items.length === 0) {
    content = (
      <div className="space-y-5">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  } else if (isError && items.length === 0) {
    content = (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#f3c2c6] bg-[#fff5f6] px-3 py-2.5 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
        <span className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {t("load_error")}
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
  } else if (items.length === 0) {
    content = (
      <p className="text-sm text-[#595959] dark:text-gray-400">{t("empty")}</p>
    );
  } else {
    content = (
      <div className="space-y-5">
        {items.map((item) => (
          <BookingItemCard
            key={item.id}
            bookingId={bookingId}
            item={item}
            currency={currency}
          />
        ))}
      </div>
    );
  }

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <BedDouble className="h-5 w-5 text-[#0071c2]" />
        {title ?? t("title")}
      </h2>

      <div className="mt-4">{content}</div>
    </section>
  );
}
