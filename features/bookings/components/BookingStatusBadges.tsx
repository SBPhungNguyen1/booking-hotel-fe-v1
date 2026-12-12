"use client";

import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";

const BOOKING_STATUS_STYLES: Record<string, string> = {
  PENDING:
    "bg-[#fff8e6] text-[#7a5b00] dark:bg-[#febb02]/15 dark:text-[#ffd873]",
  CONFIRMED:
    "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/15 dark:text-emerald-300",
  CANCELLED:
    "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/15 dark:text-red-300",
  COMPLETED:
    "bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]",
  EXPIRED:
    "bg-[#eeeeee] text-[#595959] dark:bg-white/10 dark:text-gray-300",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PENDING:
    "bg-[#fff8e6] text-[#7a5b00] dark:bg-[#febb02]/15 dark:text-[#ffd873]",
  SUCCESS:
    "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/15 dark:text-emerald-300",
  FAILED:
    "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/15 dark:text-red-300",
  REFUNDED:
    "bg-[#ece4f7] text-[#5b2d8e] dark:bg-violet-500/15 dark:text-violet-300",
};

interface BookingStatusBadgeProps {
  status: string;
}

export function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  const t = useTranslations("customer_booking");
  const normalized = status.trim().toUpperCase();
  const known = normalized in BOOKING_STATUS_STYLES;

  return (
    <Badge
      variant="secondary"
      className={`rounded-[3px] px-2 py-0.5 text-xs font-semibold ${
        BOOKING_STATUS_STYLES[normalized] ??
        "bg-[#eeeeee] text-[#595959] dark:bg-white/10 dark:text-gray-300"
      }`}
    >
      {known ? t(`status.${normalized}`) : status}
    </Badge>
  );
}

interface PaymentStatusBadgeProps {
  status: string;
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const t = useTranslations("customer_booking");
  const normalized = status.trim().toUpperCase();
  const known = normalized in PAYMENT_STATUS_STYLES;

  return (
    <Badge
      variant="secondary"
      className={`rounded-[3px] px-2 py-0.5 text-xs font-semibold ${
        PAYMENT_STATUS_STYLES[normalized] ??
        "bg-[#eeeeee] text-[#595959] dark:bg-white/10 dark:text-gray-300"
      }`}
    >
      {known ? t(`payment_status.${normalized}`) : status}
    </Badge>
  );
}
