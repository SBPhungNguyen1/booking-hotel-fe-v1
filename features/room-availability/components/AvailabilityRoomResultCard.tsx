"use client";

import { useTranslations } from "next-intl";
import { CheckCircle2, DoorOpen, Users, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { AvailabilityCheckRoomItem } from "../types/room-availability.type";

import AvailabilityNightlyBreakdown from "./AvailabilityNightlyBreakdown";
import AvailabilityPriceSummary from "./AvailabilityPriceSummary";

interface AvailabilityRoomResultCardProps {
  room: AvailabilityCheckRoomItem;
  currency: string;
}

export default function AvailabilityRoomResultCard({
  room,
  currency,
}: AvailabilityRoomResultCardProps) {
  const t = useTranslations("public_room_availability");
  const unavailableNights = room.nights.filter(
    (night) => !night.is_bookable
  ).length;

  return (
    <article className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#003580] dark:text-white">
            {room.room_name}
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#595959] dark:text-gray-400">
            <span className="inline-flex items-center gap-1">
              <DoorOpen className="h-3.5 w-3.5 text-[#0071c2]" />
              {t("requested_quantity", { count: room.quantity })}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#0071c2]" />
              {t("available_rooms_count", { count: room.available_rooms })}
            </span>
          </div>
        </div>

        <Badge
          variant="secondary"
          className={`shrink-0 rounded-[3px] ${
            room.is_available
              ? "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/20 dark:text-emerald-300"
              : "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/20 dark:text-red-300"
          }`}
        >
          {room.is_available ? (
            <CheckCircle2 className="mr-1 h-3 w-3" />
          ) : (
            <XCircle className="mr-1 h-3 w-3" />
          )}
          {room.is_available
            ? t("room_status_available")
            : t("room_status_unavailable")}
        </Badge>
      </div>

      {unavailableNights > 0 && (
        <p className="mt-2 text-xs font-medium text-[#a80d18] dark:text-red-300">
          {t("unavailable_nights_note", { count: unavailableNights })}
        </p>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
        <AvailabilityNightlyBreakdown
          nights={room.nights}
          currency={currency}
        />

        <AvailabilityPriceSummary
          nights={room.nights}
          quantity={room.quantity}
          currency={currency}
        />
      </div>
    </article>
  );
}
