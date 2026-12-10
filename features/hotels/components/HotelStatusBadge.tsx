"use client";

import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";

import type { HotelStatus } from "../types/hotel.type";
import { getHotelStatusClass } from "../utils/hotel-options";

interface HotelStatusBadgeProps {
  status: HotelStatus;
  className?: string;
}

export default function HotelStatusBadge({
  status,
  className,
}: HotelStatusBadgeProps) {
  const t = useTranslations("hotel_status");

  return (
    <Badge
      className={`rounded-[3px] px-2 py-0.5 text-xs font-semibold ${getHotelStatusClass(
        status
      )} ${className ?? ""}`}
    >
      {t(status)}
    </Badge>
  );
}
