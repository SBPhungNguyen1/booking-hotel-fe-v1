"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { CalendarDays, Info, Users } from "lucide-react";
import { differenceInCalendarDays, parseISO } from "date-fns";

import { Button } from "@/components/ui/button";

import { formatDisplayDate } from "../utils/public-hotel-options";

interface PublicHotelBookingCardProps {
  checkInDate?: string;
  checkOutDate?: string;
  adults?: number;
  childGuests?: number;
  rooms?: number;
}

export default function PublicHotelBookingCard({
  checkInDate,
  checkOutDate,
  adults,
  childGuests,
  rooms,
}: PublicHotelBookingCardProps) {
  const t = useTranslations("public_hotel");

  const nights =
    checkInDate && checkOutDate
      ? differenceInCalendarDays(
          parseISO(checkOutDate),
          parseISO(checkInDate)
        )
      : null;

  const hasGuests =
    adults !== undefined || childGuests !== undefined || rooms !== undefined;

  const browseQuery = (() => {
    const params = new URLSearchParams();
    if (checkInDate) params.set("check_in_date", checkInDate);
    if (checkOutDate) params.set("check_out_date", checkOutDate);
    if (adults !== undefined) params.set("adults", String(adults));
    if (childGuests !== undefined) params.set("children", String(childGuests));
    if (rooms !== undefined) params.set("rooms", String(rooms));
    const query = params.toString();
    return query ? `/hotels?${query}` : "/hotels";
  })();

  return (
    <aside className="rounded-md border border-[#b8d2f0] bg-white p-4 shadow-[0_2px_8px_rgba(0,53,128,0.10)] dark:border-white/15 dark:bg-[#1c1f26]">
      <h2 className="text-base font-bold text-[#003580] dark:text-white">
        {t("booking_title")}
      </h2>

      <div className="mt-3 space-y-2.5 text-sm">
        <p className="flex items-start gap-2 text-[#262626] dark:text-gray-200">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
          <span>
            <span className="block text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
              {t("booking_dates_label")}
            </span>
            {checkInDate || checkOutDate ? (
              <>
                {[checkInDate, checkOutDate]
                  .filter(Boolean)
                  .map((value) => formatDisplayDate(value as string))
                  .join(" → ")}
                {nights !== null && nights > 0 && (
                  <span className="text-[#595959] dark:text-gray-400">
                    {" "}
                    · {t("nights", { count: nights })}
                  </span>
                )}
              </>
            ) : (
              <span className="text-[#595959] dark:text-gray-400">
                {t("booking_no_dates")}
              </span>
            )}
          </span>
        </p>

        {hasGuests && (
          <p className="flex items-start gap-2 text-[#262626] dark:text-gray-200">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                {t("booking_guests_label")}
              </span>
              {t("guests_summary", {
                adults: adults ?? 2,
                children: childGuests ?? 0,
                rooms: rooms ?? 1,
              })}
            </span>
          </p>
        )}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-[3px] bg-[#fff8e6] p-3 text-xs leading-relaxed text-[#7a5b00] dark:bg-[#febb02]/10 dark:text-[#ffd873]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>{t("booking_hint")}</p>
      </div>

      <Button type="button" disabled className="mt-4 w-full" aria-disabled="true">
        {t("booking_unavailable")}
      </Button>

      <Button
        nativeButton={false}
        render={<Link href={browseQuery} />}
        variant="outline"
        className="mt-2 w-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
      >
        {t("browse_hotels")}
      </Button>
    </aside>
  );
}
