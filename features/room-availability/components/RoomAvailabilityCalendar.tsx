"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, CalendarDays, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useRoomAvailability from "../hooks/use-room-availability";
import {
  formatAvailabilityDate,
  formatAvailabilityPrice,
  getInclusiveCalendarEnd,
  getRoomAvailabilityStatus,
  type RoomAvailabilityStatus,
} from "../utils/room-availability-format";

import RoomAvailabilityLegend from "./RoomAvailabilityLegend";

interface RoomAvailabilityCalendarProps {
  hotelId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
}

const CARD_STYLES: Record<RoomAvailabilityStatus, string> = {
  available:
    "border-[#bfe3c5] bg-[#f6fff8] dark:border-emerald-500/30 dark:bg-emerald-500/10",
  sold_out:
    "border-[#f3c2c6] bg-[#fff7f7] dark:border-red-500/30 dark:bg-red-500/10",
  closed:
    "border-[#eadfbd] bg-[#fffdf5] dark:border-amber-500/30 dark:bg-amber-500/10",
  no_inventory:
    "border-[#e0e0e0] bg-[#fafafa] dark:border-white/15 dark:bg-white/5",
};

const BADGE_STYLES: Record<RoomAvailabilityStatus, string> = {
  available:
    "rounded-[3px] bg-[#e6f4ea] text-[#008009] hover:bg-[#e6f4ea] dark:bg-emerald-500/20 dark:text-emerald-300",
  sold_out:
    "rounded-[3px] bg-[#f3c2c6] text-[#a80d18] hover:bg-[#f3c2c6] dark:bg-red-500/20 dark:text-red-300",
  closed:
    "rounded-[3px] bg-[#fff0c2] text-[#7a5b00] hover:bg-[#fff0c2] dark:bg-amber-500/20 dark:text-amber-200",
  no_inventory:
    "rounded-[3px] bg-[#e9e9e9] text-[#595959] hover:bg-[#e9e9e9] dark:bg-white/10 dark:text-gray-300",
};

const STATUS_LABEL_KEYS: Record<RoomAvailabilityStatus, string> = {
  available: "status_available",
  sold_out: "status_sold_out",
  closed: "status_closed",
  no_inventory: "status_no_inventory",
};

export default function RoomAvailabilityCalendar({
  hotelId,
  roomId,
  checkInDate,
  checkOutDate,
}: RoomAvailabilityCalendarProps) {
  const t = useTranslations("public_room_availability");
  const tc = useTranslations("common");
  const locale = useLocale();

  const { useRoomAvailability: useRoomAvailabilityQuery } =
    useRoomAvailability();

  const params = useMemo(
    () => ({
      start_date: checkInDate,
      end_date: getInclusiveCalendarEnd(checkOutDate),
    }),
    [checkInDate, checkOutDate]
  );

  const { data, isLoading, isFetching, isError, refetch } =
    useRoomAvailabilityQuery(hotelId, roomId, params);

  const availability = data?.data;
  const items = availability?.items ?? [];
  const currency = availability?.currency ?? "";
  const loading = isLoading || isFetching;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#003580] dark:text-white">
            <CalendarDays className="h-4 w-4 text-[#0071c2]" />
            {t("calendar_title")}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#595959] dark:text-gray-400">
            {t("calendar_description")}
          </p>
        </div>
      </div>

      <RoomAvailabilityLegend />

      {isError ? (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("calendar_load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      ) : loading ? (
        <AvailabilityCalendarSkeleton />
      ) : items.length === 0 ? (
        <p className="rounded-md border border-dashed border-[#b8d2f0] bg-[#f8fbff] px-4 py-8 text-center text-sm text-[#595959] dark:border-white/15 dark:bg-white/5 dark:text-gray-400">
          {t("calendar_empty")}
        </p>
      ) : (
        <div
          className={`grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3 ${
            isFetching ? "opacity-70" : ""
          }`}
          aria-busy={isFetching}
        >
          {items.map((item) => {
            const status = getRoomAvailabilityStatus(item);
            const price = formatAvailabilityPrice(
              item.price_per_night,
              currency
            );

            return (
              <article
                key={item.date}
                className={`rounded-md border p-3 shadow-sm ${CARD_STYLES[status]}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#1a1a1a] dark:text-gray-50">
                    {formatAvailabilityDate(item.date, locale)}
                  </h4>
                  <Badge
                    variant="secondary"
                    className={`shrink-0 ${BADGE_STYLES[status]}`}
                  >
                    {t(STATUS_LABEL_KEYS[status])}
                  </Badge>
                </div>

                <dl className="mt-2.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#595959] dark:text-gray-400">
                      {t("inventory_label")}
                    </dt>
                    <dd className="font-medium text-[#262626] dark:text-gray-200">
                      {item.has_inventory
                        ? t("inventory_available")
                        : t("inventory_missing")}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#595959] dark:text-gray-400">
                      {t("closed_label")}
                    </dt>
                    <dd className="font-medium text-[#262626] dark:text-gray-200">
                      {item.is_closed ? t("closed_yes") : t("closed_no")}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#595959] dark:text-gray-400">
                      {t("available_rooms")}
                    </dt>
                    <dd className="font-mono font-semibold text-[#262626] dark:text-gray-100">
                      {item.available_rooms}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#595959] dark:text-gray-400">
                      {t("bookable_rooms")}
                    </dt>
                    <dd className="font-mono font-semibold text-[#262626] dark:text-gray-100">
                      {item.bookable_rooms}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 border-t border-black/5 pt-2.5 text-sm font-bold text-[#1a1a1a] dark:border-white/10 dark:text-gray-50">
                  {price || t("price_unavailable")}
                  {price && (
                    <span className="ml-1 text-xs font-normal text-[#595959] dark:text-gray-400">
                      {t("per_night")}
                    </span>
                  )}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AvailabilityCalendarSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-44 w-full rounded-md" />
      ))}
    </div>
  );
}
