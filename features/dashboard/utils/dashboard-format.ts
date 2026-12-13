import { format, parseISO } from "date-fns";

import type { DashboardRevenueAmount } from "../types/admin-dashboard.type";
import { formatRoomPrice } from "@/features/public-rooms/utils/public-room-options";

export interface RevenueTotal {
  currency: string;
  total: number;
}

export type ChartDatum = {
  label: string;
  value: number;
};

/**
 * Aggregates revenue entries by currency. Entries that share a currency are
 * summed; different currencies are never merged into one total.
 */
export const sumRevenueAmounts = (
  amounts: DashboardRevenueAmount[] | null | undefined
): RevenueTotal[] => {
  const totals = new Map<string, number>();

  for (const entry of amounts ?? []) {
    const parsed = Number(entry.amount);

    if (!Number.isFinite(parsed)) continue;

    const current = totals.get(entry.currency) ?? 0;
    totals.set(entry.currency, current + parsed);
  }

  return [...totals.entries()].map(([currency, total]) => ({
    currency,
    total,
  }));
};

/** Formats a single revenue entry exactly as returned by the API. */
export const formatRevenueAmount = (entry: DashboardRevenueAmount): string =>
  formatRoomPrice(entry.amount, entry.currency);

/** Formats a summed revenue total for one currency. */
export const formatRevenueTotal = (total: RevenueTotal): string =>
  formatRoomPrice(String(total.total), total.currency);

export const formatCount = (value: number): string =>
  new Intl.NumberFormat("en-US").format(value);

/** Short chart label for a YYYY-MM-DD date string. */
export const formatDayLabel = (value: string): string => {
  const date = parseISO(value);

  if (Number.isNaN(date.getTime())) return value;

  return format(date, "MMM d");
};

/** Short chart label for a YYYY-MM month string. */
export const formatMonthLabel = (value: string): string => {
  const date = parseISO(value);

  if (Number.isNaN(date.getTime())) return value;

  return format(date, "MMM yyyy");
};

/** Human-readable dashboard date (e.g. check-in/out, created dates). */
export const formatDashboardDate = (value: string | null | undefined): string => {
  if (!value) return "";

  const date = parseISO(value);

  if (Number.isNaN(date.getTime())) return value;

  return format(date, "MMM d, yyyy");
};

/** Human-readable dashboard date-time (e.g. created_at timestamps). */
export const formatDashboardDateTime = (
  value: string | null | undefined
): string => {
  if (!value) return "";

  const date = parseISO(value);

  if (Number.isNaN(date.getTime())) return value;

  return format(date, "MMM d, yyyy HH:mm");
};

/** Groups monthly revenue for each currency separately. */
export const groupRevenueByMonth = (
  byMonth: Array<{ month: string; amounts: DashboardRevenueAmount[] }> | null | undefined
): Record<string, ChartDatum[]> => {
  const byCurrency = new Map<string, Map<string, number>>();

  for (const entry of byMonth ?? []) {
    for (const amount of entry.amounts ?? []) {
      let series = byCurrency.get(amount.currency);

      if (!series) {
        series = new Map<string, number>();
        byCurrency.set(amount.currency, series);
      }

      const current = series.get(entry.month) ?? 0;
      const parsed = Number(amount.amount);

      if (Number.isFinite(parsed)) {
        series.set(entry.month, current + parsed);
      }
    }
  }

  const result: Record<string, ChartDatum[]> = {};

  for (const [currency, series] of byCurrency) {
    result[currency] = [...series.entries()].map(([month, value]) => ({
      label: formatMonthLabel(month),
      value,
    }));
  }

  return result;
};

/** Groups revenue by date for each currency separately. */
export const groupRevenueByDate = (
  byDate: Array<{ date: string; amounts: DashboardRevenueAmount[] }> | null | undefined
): Record<string, ChartDatum[]> => {
  const byCurrency = new Map<string, Map<string, number>>();

  for (const entry of byDate ?? []) {
    for (const amount of entry.amounts ?? []) {
      let series = byCurrency.get(amount.currency);

      if (!series) {
        series = new Map<string, number>();
        byCurrency.set(amount.currency, series);
      }

      const current = series.get(entry.date) ?? 0;
      const parsed = Number(amount.amount);

      if (Number.isFinite(parsed)) {
        series.set(entry.date, current + parsed);
      }
    }
  }

  const result: Record<string, ChartDatum[]> = {};

  for (const [currency, series] of byCurrency) {
    result[currency] = [...series.entries()].map(([date, value]) => ({
      label: formatDayLabel(date),
      value,
    }));
  }

  return result;
};

/** Booking trend points from a by-date series. */
export const buildBookingTrend = (
  entries: Array<{ date: string; count: number }> | null | undefined
): ChartDatum[] =>
  (entries ?? []).map((entry) => ({
    label: formatDayLabel(entry.date),
    value: entry.count,
  }));
