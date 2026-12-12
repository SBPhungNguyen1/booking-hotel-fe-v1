import { format, parseISO } from "date-fns";

import type { RoomInventoryItem } from "../types/room-inventory.type";

/**
 * Formats a YYYY-MM-DD calendar date without shifting it across time zones.
 * `parseISO` treats a date-only string as local midnight, unlike `new Date`.
 */
export const formatInventoryDate = (value: string): string => {
  const parsed = parseISO(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return format(parsed, "dd/MM/yyyy");
};

/** Returns today's local calendar date in the YYYY-MM-DD format the API expects. */
export const getTodayDateParam = (): string => format(new Date(), "yyyy-MM-dd");

/**
 * Formats a decimal-string price (e.g. "2500000", "2500000.00",
 * "150000.50") by grouping its integer part as text, so the value is
 * never converted to a JavaScript number for display.
 */
export const formatInventoryPrice = (
  value: string,
  currency?: string | null
): string => {
  if (!/^\d+(\.\d+)?$/.test(value)) {
    return [value, currency].filter(Boolean).join(" ").trim();
  }

  const [integerPart = "", fractionPart] = value.split(".");
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, "");
  const currencyCode = (currency ?? "").trim().toUpperCase();
  const isVnd = currencyCode === "VND";
  const groupSeparator = isVnd ? "." : ",";
  const decimalSeparator = isVnd ? "," : ".";
  const groupedInteger = normalizedInteger.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    groupSeparator
  );
  const formattedNumber =
    fractionPart === undefined
      ? groupedInteger
      : `${groupedInteger}${decimalSeparator}${fractionPart}`;
  const suffix = !currencyCode ? "" : isVnd ? " ₫" : ` ${currencyCode}`;

  return `${formattedNumber}${suffix}`;
};

/** Availability is always derived from the inventory totals. */
export const getAvailableRooms = (
  inventory: Pick<RoomInventoryItem, "total_rooms" | "reserved_rooms">
): number => inventory.total_rooms - inventory.reserved_rooms;
