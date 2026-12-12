"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Info,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { AvailabilityCheckData } from "../types/room-availability.type";
import { formatAvailabilityDate } from "../utils/room-availability-format";

import AvailabilityRoomResultCard from "./AvailabilityRoomResultCard";

interface AvailabilityCheckResultsProps {
  data: AvailabilityCheckData;
  hotelName: string;
  /** Booking review URL (or login return URL) shown when the stay is available. */
  bookingHref?: string;
}

export default function AvailabilityCheckResults({
  data,
  hotelName,
  bookingHref,
}: AvailabilityCheckResultsProps) {
  const t = useTranslations("public_room_availability");
  const locale = useLocale();

  return (
    <section
      aria-live="polite"
      className="space-y-4 rounded-md border border-[#b8d2f0] bg-[#f8fbff] p-4 dark:border-[#0071c2]/30 dark:bg-[#0071c2]/10 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
            <CalendarDays className="h-5 w-5 text-[#0071c2]" />
            {t("results_title")}
          </h2>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#595959] dark:text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-[#0071c2]" />
              {hotelName}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {formatAvailabilityDate(data.check_in_date, locale)} →{" "}
              {formatAvailabilityDate(data.check_out_date, locale)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t("nights_count", { count: data.nights })}</span>
          </p>
        </div>

        <Badge
          variant="secondary"
          className={`shrink-0 rounded-[3px] px-3 py-1 text-sm ${
            data.is_available
              ? "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/20 dark:text-emerald-300"
              : "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/20 dark:text-red-300"
          }`}
        >
          {data.is_available ? (
            <CheckCircle2 className="mr-1.5 h-4 w-4" />
          ) : (
            <XCircle className="mr-1.5 h-4 w-4" />
          )}
          {data.is_available
            ? t("overall_available")
            : t("overall_unavailable")}
        </Badge>
      </div>

      {data.items.length === 0 ? (
        <p className="rounded-md border border-dashed border-[#b8d2f0] bg-white px-4 py-8 text-center text-sm text-[#595959] dark:border-white/15 dark:bg-[#1c1f26] dark:text-gray-400">
          {t("results_empty")}
        </p>
      ) : (
        <div className="space-y-3">
          {data.items.map((room) => (
            <AvailabilityRoomResultCard
              key={room.room_type_id}
              room={room}
              currency={data.currency}
            />
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-[3px] bg-white p-3 shadow-sm dark:bg-[#1c1f26] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2 text-xs leading-relaxed text-[#595959] dark:text-gray-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
          <p>
            {data.is_available
              ? t("next_step_available")
              : t("next_step_unavailable")}
          </p>
        </div>

        {data.is_available && bookingHref && (
          <Button
            nativeButton={false}
            render={<Link href={bookingHref} />}
            className="w-full shrink-0 bg-[#0071c2] text-white hover:bg-[#005999] sm:w-auto"
          >
            {t("proceed_to_booking")}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </section>
  );
}
