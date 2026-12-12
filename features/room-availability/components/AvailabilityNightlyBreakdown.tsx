"use client";

import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { AvailabilityCheckNightItem } from "../types/room-availability.type";
import {
  formatAvailabilityDateShort,
  formatAvailabilityPrice,
} from "../utils/room-availability-format";

interface AvailabilityNightlyBreakdownProps {
  nights: AvailabilityCheckNightItem[];
  currency: string;
}

export default function AvailabilityNightlyBreakdown({
  nights,
  currency,
}: AvailabilityNightlyBreakdownProps) {
  const t = useTranslations("public_room_availability");
  const locale = useLocale();

  if (nights.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-[#d1d9e6] px-3 py-4 text-center text-xs text-[#595959] dark:border-white/15 dark:text-gray-400">
        {t("night_breakdown_empty")}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-bold text-[#003580] dark:text-white">
        {t("night_breakdown_title")}
      </h4>

      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {nights.map((night) => {
          const price = formatAvailabilityPrice(
            night.price_per_night,
            currency
          );

          return (
            <li
              key={night.date}
              className={`rounded-md border p-3 text-xs ${
                night.is_bookable
                  ? "border-[#bfe3c5] bg-[#f6fff8] dark:border-emerald-500/30 dark:bg-emerald-500/10"
                  : "border-[#f3c2c6] bg-[#fff7f7] dark:border-red-500/30 dark:bg-red-500/10"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-[#1a1a1a] dark:text-gray-50">
                  {formatAvailabilityDateShort(night.date, locale)}
                </span>

                <Badge
                  variant="secondary"
                  className={`shrink-0 rounded-[3px] ${
                    night.is_bookable
                      ? "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/20 dark:text-red-300"
                  }`}
                >
                  {night.is_bookable ? (
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                  ) : (
                    <XCircle className="mr-1 h-3 w-3" />
                  )}
                  {night.is_bookable
                    ? t("night_bookable")
                    : t("night_not_bookable")}
                </Badge>
              </div>

              <div className="mt-2 space-y-1 text-[#595959] dark:text-gray-400">
                <p className="flex items-center justify-between gap-2">
                  <span>{t("inventory_label")}</span>
                  <span className="font-medium text-[#262626] dark:text-gray-200">
                    {night.has_inventory
                      ? t("inventory_available")
                      : t("inventory_missing")}
                  </span>
                </p>

                <p className="flex items-center justify-between gap-2">
                  <span>{t("closed_label")}</span>
                  <span className="font-medium text-[#262626] dark:text-gray-200">
                    {night.is_closed ? t("closed_yes") : t("closed_no")}
                  </span>
                </p>

                <p className="flex items-center justify-between gap-2">
                  <span>{t("available_rooms")}</span>
                  <span className="font-mono font-semibold text-[#262626] dark:text-gray-100">
                    {night.available_rooms}
                  </span>
                </p>
              </div>

              <p className="mt-2 border-t border-black/5 pt-2 text-sm font-bold text-[#1a1a1a] dark:border-white/10 dark:text-gray-50">
                {price || t("price_unavailable")}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
