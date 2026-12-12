import type { CancellationPolicyRule } from "../types/cancellation.type";

export const formatCancellationDate = (value: string) =>
  new Date(value).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export const formatCancellationDateTime = (value: string) =>
  new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * Formats the API decimal string ("100.00") for display without changing its
 * value. Unparseable values are returned untouched instead of being invented.
 */
export const formatRefundPercentage = (value: string) => {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return value;
  }

  const normalized = Number.isInteger(parsed)
    ? `${parsed}`
    : `${parsed}`.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");

  return `${normalized}%`;
};

export const sortCancellationRules = (
  rules: CancellationPolicyRule[]
): CancellationPolicyRule[] =>
  [...rules].sort(
    (a, b) =>
      a.display_order - b.display_order ||
      a.hours_before_checkin - b.hours_before_checkin
  );
