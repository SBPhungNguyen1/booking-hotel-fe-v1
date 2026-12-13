import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";

import type { RefundStatus } from "../types/refund.type";

const REFUND_STATUS_STYLES: Record<string, string> = {
  PENDING:
    "bg-[#fff8e6] text-[#7a5b00] dark:bg-[#febb02]/15 dark:text-[#ffd873]",
  PROCESSING:
    "bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]",
  SUCCEEDED:
    "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/15 dark:text-emerald-300",
  FAILED:
    "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/15 dark:text-red-300",
};

interface RefundStatusBadgeProps {
  status: RefundStatus | string;
}

export function RefundStatusBadge({ status }: RefundStatusBadgeProps) {
  const t = useTranslations("admin_refund");
  const normalized = status.trim().toUpperCase();
  const known = normalized in REFUND_STATUS_STYLES;

  return (
    <Badge
      variant="secondary"
      className={`rounded-[3px] px-2 py-0.5 text-xs font-semibold ${
        REFUND_STATUS_STYLES[normalized] ??
        "bg-[#eeeeee] text-[#595959] dark:bg-white/10 dark:text-gray-300"
      }`}
    >
      {known ? t(`status.${normalized}`) : status}
    </Badge>
  );
}
