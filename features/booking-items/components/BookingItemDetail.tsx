"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { formatBookingMoney } from "@/features/bookings/utils/booking-format";
import type { BookingItem } from "@/features/bookings/types/booking.type";

import { useBookingItem } from "../hooks/use-booking-item";

interface BookingItemDetailProps {
  bookingId: string;
  item: BookingItem;
  currency?: string;
}

export default function BookingItemDetail({
  bookingId,
  item,
  currency,
}: BookingItemDetailProps) {
  const t = useTranslations("booking_items");

  const { useBookingItemDetail } = useBookingItem();
  const { data } = useBookingItemDetail(bookingId, item.id);

  const detail: BookingItem = data?.data ?? item;

  const rows: { label: string; value: ReactNode }[] = [
    {
      label: t("quantity"),
      value: detail.quantity,
    },
    {
      label: t("adults"),
      value: detail.adults,
    },
    {
      label: t("children"),
      value: detail.children,
    },
    {
      label: t("unit_price"),
      value: formatBookingMoney(detail.unit_price_snapshot, currency),
    },
    {
      label: t("subtotal"),
      value: formatBookingMoney(detail.subtotal, currency),
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
      {rows.map((row) => (
        <div key={row.label}>
          <dt className="text-xs text-[#595959] dark:text-gray-400">
            {row.label}
          </dt>
          <dd className="mt-0.5 font-medium text-[#1a1a1a] dark:text-gray-50">
            {row.value}
          </dd>
        </div>
      ))}

      {detail.room_type_id && (
        <div className="col-span-2 sm:col-span-3">
          <dt className="text-xs text-[#595959] dark:text-gray-400">
            {t("room_type_id")}
          </dt>
          <dd className="mt-0.5 font-mono text-xs break-all text-[#595959] dark:text-gray-400">
            {detail.room_type_id}
          </dd>
        </div>
      )}
    </dl>
  );
}
