import { format } from "date-fns";

import { formatRoomPrice } from "@/features/public-rooms/utils/public-room-options";

import type {
  AvailabilityCheckNightItem,
  RoomAvailabilityItem,
} from "../types/room-availability.type";

const DATE_PARAM_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export type RoomAvailabilityStatus =
  | "available"
  | "sold_out"
  | "closed"
  | "no_inventory";

const toUtcDate = (value: string): Date | null => {
  if (!DATE_PARAM_PATTERN.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (Number.isNaN(date.getTime())) return null;

  const normalized = date.toISOString().slice(0, 10);
  return normalized === value ? date : null;
};

/** Returns true only for a real calendar date in the API's YYYY-MM-DD format. */
export const isDateParam = (value: string | null | undefined): value is string =>
  typeof value === "string" && toUtcDate(value) !== null;

/** Today in the guest's local timezone, formatted for the API. */
export const getTodayDateParam = (): string => format(new Date(), "yyyy-MM-dd");

/** Adds calendar days without crossing a timezone boundary. */
export const addDaysToDateParam = (value: string, days: number): string => {
  const date = toUtcDate(value);
  if (!date) return value;

  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/** Number of nights between check-in and the exclusive check-out date. */
export const getStayNights = (checkIn: string, checkOut: string): number => {
  const start = toUtcDate(checkIn);
  const end = toUtcDate(checkOut);
  if (!start || !end) return 0;

  return Math.round((end.getTime() - start.getTime()) / MILLISECONDS_PER_DAY);
};

/** Converts the exclusive check-out date into the inclusive calendar end date. */
export const getInclusiveCalendarEnd = (checkOutDate: string): string =>
  addDaysToDateParam(checkOutDate, -1);

const getIntlLocale = (locale: string): string =>
  locale === "vi" ? "vi-VN" : "en-US";

/** Localized date display that never shifts a date-only value. */
export const formatAvailabilityDate = (
  value: string,
  locale: string
): string => {
  const date = toUtcDate(value);
  if (!date) return value;

  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

/** Short localized date used in nightly rows. */
export const formatAvailabilityDateShort = (
  value: string,
  locale: string
): string => {
  const date = toUtcDate(value);
  if (!date) return value;

  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(date);
};

export const formatAvailabilityPrice = (
  price: string | null,
  currency: string
): string =>
  price && price.trim() ? formatRoomPrice(price, currency) : "";

export const getRoomAvailabilityStatus = (
  item: Pick<
    RoomAvailabilityItem,
    "has_inventory" | "is_closed" | "available_rooms" | "bookable_rooms"
  >
): RoomAvailabilityStatus => {
  if (item.is_closed) return "closed";
  if (!item.has_inventory) return "no_inventory";
  if (item.available_rooms <= 0 || item.bookable_rooms <= 0) return "sold_out";
  return "available";
};

interface ParsedDecimal {
  units: bigint;
  scale: number;
}

const parseDecimal = (value: string): ParsedDecimal | null => {
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(value.trim());
  if (!match) return null;

  const [, sign, whole, fraction = ""] = match;
  const units = BigInt(`${whole}${fraction}`);

  return {
    units: sign === "-" ? -units : units,
    scale: fraction.length,
  };
};

const ZERO = BigInt(0);
const TEN = BigInt(10);

const formatScaledDecimal = (value: bigint, scale: number): string => {
  const negative = value < ZERO;
  const digits = (negative ? -value : value).toString();
  const padded = digits.padStart(scale + 1, "0");
  const whole = padded.slice(0, padded.length - scale);
  const fraction = scale > 0 ? padded.slice(padded.length - scale) : "";

  return `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
};

export interface AvailabilityPriceEstimate {
  amount: string | null;
  pricedNights: number;
  totalNights: number;
}

/**
 * Calculates an estimated stay price with BigInt scaling so decimal strings
 * never pass through floating-point arithmetic.
 */
export const estimateStayPrice = (
  nights: Pick<AvailabilityCheckNightItem, "price_per_night">[],
  quantity: number
): AvailabilityPriceEstimate => {
  const parsedNights = nights
    .map((night) => {
      if (!night.price_per_night?.trim()) return null;
      return parseDecimal(night.price_per_night);
    })
    .filter((value): value is ParsedDecimal => value !== null);

  if (parsedNights.length === 0) {
    return {
      amount: null,
      pricedNights: 0,
      totalNights: nights.length,
    };
  }

  const scale = Math.max(...parsedNights.map((night) => night.scale));
  const nightlyTotal = parsedNights.reduce((total, night) => {
    const factor = TEN ** BigInt(scale - night.scale);
    return total + night.units * factor;
  }, ZERO);

  const stayTotal = nightlyTotal * BigInt(Math.max(0, Math.trunc(quantity)));

  return {
    amount: formatScaledDecimal(stayTotal, scale),
    pricedNights: parsedNights.length,
    totalNights: nights.length,
  };
};
