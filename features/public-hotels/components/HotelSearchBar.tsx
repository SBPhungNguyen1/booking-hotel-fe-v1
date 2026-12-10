"use client";

import { useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { MapPin, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import HotelDateRangePicker from "./HotelDateRangePicker";
import HotelGuestSelector, {
  type HotelGuestSelection,
} from "./HotelGuestSelector";
import {
  DEFAULT_PUBLIC_HOTEL_STATE,
  parsePublicHotelState,
  serializePublicHotelState,
  type PublicHotelSearchState,
} from "../utils/public-hotel-query";

interface HotelSearchBarProps {
  /** Current search fields; the bar owns its local edits until submit. */
  keyword?: string;
  checkInDate?: string;
  checkOutDate?: string;
  adults?: number;
  childGuests?: number;
  rooms?: number;
}

export default function HotelSearchBar({
  keyword = "",
  checkInDate,
  checkOutDate,
  adults,
  childGuests,
  rooms,
}: HotelSearchBarProps) {
  const t = useTranslations("public_hotel");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [destination, setDestination] = useState(keyword);
  const [dates, setDates] = useState<{
    checkInDate?: string;
    checkOutDate?: string;
  }>({ checkInDate, checkOutDate });
  const [guests, setGuests] = useState<HotelGuestSelection>({
    adults: adults ?? 2,
    children: childGuests ?? 0,
    rooms: rooms ?? 1,
  });
  const [dateError, setDateError] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      dates.checkInDate &&
      dates.checkOutDate &&
      dates.checkOutDate <= dates.checkInDate
    ) {
      setDateError(true);
      return;
    }

    setDateError(false);

    // Preserve active filters when searching from the listing page; start
    // clean when searching from a hotel detail page.
    const base: PublicHotelSearchState = pathname.startsWith("/hotels")
      ? parsePublicHotelState(new URLSearchParams(searchParams.toString()))
      : { ...DEFAULT_PUBLIC_HOTEL_STATE, amenity_ids: [] };

    const params = serializePublicHotelState(base, {
      keyword: destination.trim(),
      check_in_date: dates.checkInDate,
      check_out_date: dates.checkOutDate,
      adults: guests.adults,
      children: guests.children,
      rooms: guests.rooms,
      page: 1,
    });

    router.push(`/hotels?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="rounded-md bg-[#febb02] p-1 shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
        <div className="grid grid-cols-1 gap-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1.1fr)_auto]">
          {/* Destination */}
          <div className="relative min-w-0">
            <label htmlFor="hotel-search-destination" className="sr-only">
              {t("destination")}
            </label>
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959] dark:text-gray-400" />
            <Input
              id="hotel-search-destination"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              placeholder={t("destination_placeholder")}
              aria-invalid={dateError}
              className="h-12 border-transparent bg-white pl-9 shadow-none dark:bg-[#252b36]"
            />
          </div>

          {/* Dates */}
          <HotelDateRangePicker
            checkInDate={dates.checkInDate}
            checkOutDate={dates.checkOutDate}
            onChange={(next) => {
              setDates(next);
              setDateError(false);
            }}
          />

          {/* Guests */}
          <HotelGuestSelector value={guests} onChange={setGuests} />

          {/* Submit */}
          <Button
            type="submit"
            variant="searchBtn"
            className="h-12 px-6 text-base font-semibold lg:h-full"
          >
            <Search className="mr-2 h-5 w-5" />
            {t("search")}
          </Button>
        </div>
      </div>

      {dateError && (
        <p role="alert" className="mt-2 text-sm font-medium text-[#a80d18] dark:text-red-300">
          {t("invalid_date_range")}
        </p>
      )}
    </form>
  );
}
