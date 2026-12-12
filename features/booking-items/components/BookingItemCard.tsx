"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Users } from "lucide-react";

import { Button } from "@/components/ui/button";

import { formatBookingMoney } from "@/features/bookings/utils/booking-format";
import type { BookingItem } from "@/features/bookings/types/booking.type";

import BookingItemDetail from "./BookingItemDetail";
import BookingItemNightsTable from "./BookingItemNightsTable";

interface BookingItemCardProps {
  bookingId: string;
  item: BookingItem;
  currency?: string;
}

export default function BookingItemCard({
  bookingId,
  item,
  currency,
}: BookingItemCardProps) {
  const t = useTranslations("booking_items");

  const [isExpanded, setIsExpanded] = useState(false);

  const detailsId = `booking-item-${item.id}-details`;

  return (
    <article className="rounded-md border border-[#e7e7e7] p-4 dark:border-white/10">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#1a1a1a] dark:text-gray-50">
            {item.room_name_snapshot}
          </h3>

          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#595959] dark:text-gray-400">
            <span>
              {t("quantity")}: {item.quantity}
            </span>

            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#0071c2]" />
              {t("guests_summary", {
                adults: item.adults,
                children: item.children,
              })}
            </span>

            <span>
              {t("unit_price")}:{" "}
              {formatBookingMoney(item.unit_price_snapshot, currency)}
            </span>
          </p>
        </div>

        <p className="text-sm font-bold text-[#1a1a1a] dark:text-gray-50">
          {formatBookingMoney(item.subtotal, currency)}
        </p>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-expanded={isExpanded}
        aria-controls={detailsId}
        onClick={() => setIsExpanded((prev) => !prev)}
        className="mt-3 h-auto px-0 text-sm font-medium text-[#0071c2] hover:bg-transparent hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
      >
        {isExpanded ? t("hide_nightly_breakdown") : t("view_nightly_breakdown")}
        <ChevronDown
          aria-hidden="true"
          className={`ml-1.5 h-4 w-4 transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </Button>

      {isExpanded && (
        <div id={detailsId} className="mt-4 space-y-4 border-t border-[#e7e7e7] pt-4 dark:border-white/10">
          <BookingItemDetail bookingId={bookingId} item={item} currency={currency} />

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
              {t("nightly_breakdown")}
            </h4>

            <div className="mt-2">
              <BookingItemNightsTable
                bookingId={bookingId}
                itemId={item.id}
                currency={currency}
                initialNights={item.nights}
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
