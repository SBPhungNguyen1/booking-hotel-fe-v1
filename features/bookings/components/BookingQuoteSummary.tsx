"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  Moon,
  Users,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { formatAvailabilityDate } from "@/features/room-availability/utils/room-availability-format";

import type { BookingQuoteData } from "../types/booking.type";
import { formatBookingMoney } from "../utils/booking-format";

interface BookingQuoteSummaryProps {
  quote: BookingQuoteData;
  hotelName?: string;
}

export default function BookingQuoteSummary({
  quote,
  hotelName,
}: BookingQuoteSummaryProps) {
  const t = useTranslations("customer_booking");
  const locale = useLocale();

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[#003580] dark:text-white">
            {t("quote.title")}
          </h2>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#595959] dark:text-gray-300">
            {hotelName && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-[#0071c2]" />
                  {hotelName}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-[#0071c2]" />
              {formatAvailabilityDate(quote.check_in_date, locale)} →{" "}
              {formatAvailabilityDate(quote.check_out_date, locale)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Moon className="h-4 w-4 text-[#0071c2]" />
              {t("quote.nights_count", { count: quote.nights })}
            </span>
          </p>
        </div>

        <Badge
          variant="secondary"
          className={`shrink-0 rounded-[3px] px-3 py-1 text-sm ${
            quote.is_available
              ? "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/20 dark:text-emerald-300"
              : "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/20 dark:text-red-300"
          }`}
        >
          {quote.is_available ? (
            <CheckCircle2 className="mr-1.5 h-4 w-4" />
          ) : (
            <XCircle className="mr-1.5 h-4 w-4" />
          )}
          {quote.is_available ? t("quote.available") : t("quote.unavailable")}
        </Badge>
      </div>

      {!quote.is_available && (
        <div className="mt-4 flex items-start gap-2 rounded-[3px] border border-[#f3c2c6] bg-[#fff5f6] p-3 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{t("quote.unavailable_alert")}</p>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {quote.items.map((item) => (
          <article
            key={item.room_type_id}
            className="rounded-md border border-[#e7e7e7] p-4 dark:border-white/10"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="flex items-center gap-2 text-base font-bold text-[#1a1a1a] dark:text-gray-50">
                  <BedDouble className="h-5 w-5 shrink-0 text-[#0071c2]" />
                  <span className="break-words">{item.room_name}</span>
                </h3>

                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#595959] dark:text-gray-400">
                  <span>
                    {t("fields.quantity")}: {item.quantity}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#0071c2]" />
                    {t("quote.guests_summary", {
                      adults: item.adults,
                      children: item.children,
                    })}
                  </span>
                </p>
              </div>

              <Badge
                variant="secondary"
                className={`shrink-0 rounded-[3px] px-2 py-0.5 text-xs font-semibold ${
                  item.is_available
                    ? "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/20 dark:text-emerald-300"
                    : "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/20 dark:text-red-300"
                }`}
              >
                {item.is_available
                  ? t("quote.room_available")
                  : t("quote.room_unavailable")}
              </Badge>
            </div>

            <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
              {t("quote.nightly_breakdown")}
            </h4>

            <ul className="mt-2 divide-y divide-[#e7e7e7] dark:divide-white/10">
              {item.nights.map((night) => {
                const unavailable = !night.has_inventory || night.is_closed;

                return (
                  <li
                    key={night.stay_date}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                  >
                    <span className="font-medium text-[#262626] dark:text-gray-200">
                      {formatAvailabilityDate(night.stay_date, locale)}
                    </span>

                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {unavailable ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#d4111e] dark:text-red-300">
                          <XCircle className="h-3.5 w-3.5" />
                          {night.is_closed
                            ? t("quote.night_closed")
                            : t("quote.night_no_inventory")}
                        </span>
                      ) : (
                        <span className="text-xs text-[#595959] dark:text-gray-400">
                          {formatBookingMoney(night.unit_price, quote.currency)}{" "}
                          / {t("quote.per_night")}
                        </span>
                      )}
                      <span className="font-semibold text-[#1a1a1a] dark:text-gray-50">
                        {formatBookingMoney(night.subtotal, quote.currency)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-[#e7e7e7] pt-3 text-sm dark:border-white/10">
              <span className="font-medium text-[#595959] dark:text-gray-400">
                {t("fields.subtotal")}
              </span>
              <span className="font-bold text-[#1a1a1a] dark:text-gray-50">
                {formatBookingMoney(item.subtotal, quote.currency)}
              </span>
            </div>
          </article>
        ))}
      </div>

      <dl className="mt-5 space-y-2 border-t border-[#e7e7e7] pt-4 text-sm dark:border-white/10">
        <div className="flex items-center justify-between">
          <dt className="text-[#595959] dark:text-gray-400">
            {t("fields.subtotal")}
          </dt>
          <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
            {formatBookingMoney(quote.subtotal, quote.currency)}
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="text-[#595959] dark:text-gray-400">
            {t("fields.discount")}
          </dt>
          <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
            −{formatBookingMoney(quote.discount_amount, quote.currency)}
          </dd>
        </div>

        <div className="flex items-center justify-between border-t border-[#e7e7e7] pt-2 dark:border-white/10">
          <dt className="font-bold text-[#003580] dark:text-white">
            {t("fields.total")}
          </dt>
          <dd className="text-lg font-bold text-[#003580] dark:text-white">
            {formatBookingMoney(quote.total_amount, quote.currency)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
