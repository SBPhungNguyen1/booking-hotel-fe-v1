"use client";

import { useTranslations } from "next-intl";

import type { RoomAvailabilityStatus } from "../utils/room-availability-format";

const LEGEND_ITEMS: {
  status: RoomAvailabilityStatus;
  dotClassName: string;
  labelKey: string;
}[] = [
  {
    status: "available",
    dotClassName: "bg-[#008009]",
    labelKey: "status_available",
  },
  {
    status: "sold_out",
    dotClassName: "bg-[#d4111e]",
    labelKey: "status_sold_out",
  },
  {
    status: "closed",
    dotClassName: "bg-[#7a5b00]",
    labelKey: "status_closed",
  },
  {
    status: "no_inventory",
    dotClassName: "bg-[#8a8a8a]",
    labelKey: "status_no_inventory",
  },
];

export default function RoomAvailabilityLegend() {
  const t = useTranslations("public_room_availability");

  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#595959] dark:text-gray-400">
        {LEGEND_ITEMS.map((item) => (
          <li key={item.status} className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${item.dotClassName}`}
              aria-hidden="true"
            />
            {t(item.labelKey)}
          </li>
        ))}
      </ul>

      <p className="text-xs leading-relaxed text-[#595959] dark:text-gray-400">
        {t("no_inventory_note")}
      </p>
    </div>
  );
}
