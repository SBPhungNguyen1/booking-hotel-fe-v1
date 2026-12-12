import { formatRoomPrice } from "@/features/public-rooms/utils/public-room-options";
import {
  getStayNights,
  getTodayDateParam,
  isDateParam,
} from "@/features/room-availability/utils/room-availability-format";
import type { AvailabilityCheckFormValues } from "@/features/room-availability/types/room-availability.type";

import {
  BookingQuoteSchema,
  type BookingCreateData,
  type BookingQuoteFormValues,
} from "../types/booking.type";

/**
 * Formats a decimal-string money value for display with the project's
 * existing currency utility. Amounts are never calculated on the client;
 * every value shown comes straight from a quote/booking API response.
 */
export const formatBookingMoney = (
  value: string | null | undefined,
  currency?: string | null
): string => formatRoomPrice(value ?? "", currency ?? "");

/** Localized date-time for timestamps returned as ISO strings. */
export const formatBookingDateTime = (value: string, locale: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

/**
 * Frontend mirror of the backend cancellation eligibility rule: only
 * PENDING or CONFIRMED bookings whose check-in date has not passed can be
 * cancelled. The backend remains the source of truth.
 */
export const isBookingCancellable = (
  booking: Pick<BookingCreateData, "status" | "check_in_date">
): boolean => {
  const status = booking.status?.trim().toUpperCase();

  if (status !== "PENDING" && status !== "CONFIRMED") return false;
  if (!isDateParam(booking.check_in_date)) return false;

  // YYYY-MM-DD values compare correctly as strings.
  return booking.check_in_date >= getTodayDateParam();
};

export interface BookingIntent {
  quote: BookingQuoteFormValues;
  /** Display-only hotel name carried from the public pages; never trusted for pricing. */
  hotelName?: string;
}

const sumGuests = (items: BookingQuoteFormValues["items"]) => ({
  adults: items.reduce((total, item) => total + item.adults, 0),
  children: items.reduce((total, item) => total + item.children, 0),
});

/**
 * Builds the `/customer/bookings/create` URL from a successful availability
 * check. Only hotel id, dates and room/guest selection travel in the URL —
 * never prices. The create page always re-quotes via the backend.
 */
export const buildBookingCreatePath = (
  payload: AvailabilityCheckFormValues,
  hotelName?: string
): string => {
  const params = new URLSearchParams();
  const guests = sumGuests(payload.items);

  params.set("hotel_id", payload.hotel_id);
  params.set("check_in_date", payload.check_in_date);
  params.set("check_out_date", payload.check_out_date);
  params.set("adults", String(guests.adults));
  params.set("children", String(guests.children));
  params.set("items", JSON.stringify(payload.items));
  if (hotelName) params.set("hotel_name", hotelName);

  return `/customer/bookings/create?${params.toString()}`;
};

const parseOptionalInteger = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : undefined;
};

/**
 * Reads and validates the booking intent from URL search params. Returns
 * null when anything required is missing or malformed so the create page
 * can show an invalid-selection state instead of calling the quote API
 * with invented data.
 */
export const parseBookingIntent = (
  params: URLSearchParams
): BookingIntent | null => {
  let items: unknown = null;

  try {
    const rawItems = params.get("items");
    items = rawItems ? JSON.parse(rawItems) : null;
  } catch {
    return null;
  }

  const itemsArray = Array.isArray(items) ? items : [];
  const summed = sumGuests(
    itemsArray as BookingQuoteFormValues["items"]
  );

  const candidate = {
    hotel_id: params.get("hotel_id") ?? "",
    check_in_date: params.get("check_in_date") ?? "",
    check_out_date: params.get("check_out_date") ?? "",
    adults: parseOptionalInteger(params.get("adults")) ?? summed.adults,
    children: parseOptionalInteger(params.get("children")) ?? summed.children,
    items,
  };

  const parsed = BookingQuoteSchema.safeParse(candidate);

  if (!parsed.success) return null;
  if (!isDateParam(parsed.data.check_in_date)) return null;
  if (getStayNights(parsed.data.check_in_date, parsed.data.check_out_date) <= 0) {
    return null;
  }

  const hotelName = params.get("hotel_name")?.trim() || undefined;

  return {
    quote: parsed.data,
    hotelName,
  };
};
