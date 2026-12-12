"use client";

import { useTranslations } from "next-intl";
import { Calculator, Info } from "lucide-react";

import { formatRoomPrice } from "@/features/public-rooms/utils/public-room-options";

import type { AvailabilityCheckNightItem } from "../types/room-availability.type";
import { estimateStayPrice } from "../utils/room-availability-format";

interface AvailabilityPriceSummaryProps {
  nights: AvailabilityCheckNightItem[];
  quantity: number;
  currency: string;
}

export default function AvailabilityPriceSummary({
  nights,
  quantity,
  currency,
}: AvailabilityPriceSummaryProps) {
  const t = useTranslations("public_room_availability");
  const estimate = estimateStayPrice(nights, quantity);
  const amount = estimate.amount
    ? formatRoomPrice(estimate.amount, currency)
    : "";

  return (
    <div className="rounded-md border border-[#b8d2f0] bg-[#f8fbff] p-3 dark:border-[#0071c2]/30 dark:bg-[#0071c2]/10">
      <h4 className="flex items-center gap-2 text-sm font-bold text-[#003580] dark:text-white">
        <Calculator className="h-4 w-4 text-[#0071c2]" />
        {t("price_summary_title")}
      </h4>

      {amount ? (
        <>
          <p className="mt-2 text-xl font-bold text-[#1a1a1a] dark:text-gray-50">
            {amount}
            <span className="ml-1 text-xs font-normal text-[#595959] dark:text-gray-400">
              {t("estimate_label")}
            </span>
          </p>

          <p className="mt-0.5 text-xs text-[#595959] dark:text-gray-400">
            {t("price_summary_quantity", { count: quantity })}
          </p>

          <p className="mt-0.5 text-xs text-[#595959] dark:text-gray-400">
            {t("price_summary_nights", {
              priced: estimate.pricedNights,
              total: estimate.totalNights,
            })}
          </p>
        </>
      ) : (
        <p className="mt-2 text-xs text-[#595959] dark:text-gray-400">
          {t("price_summary_unavailable")}
        </p>
      )}

      <p className="mt-2 flex items-start gap-1.5 border-t border-[#dbe5f1] pt-2 text-[11px] leading-relaxed text-[#595959] dark:border-white/10 dark:text-gray-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {t("price_summary_note")}
      </p>
    </div>
  );
}
