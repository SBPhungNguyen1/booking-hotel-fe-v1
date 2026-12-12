"use client";

import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";

import type { CancellationPolicyRule } from "../types/cancellation.type";
import { formatRefundPercentage } from "../utils/cancellation-format";

interface CancellationPolicyRuleItemProps {
  rule: CancellationPolicyRule;
}

export default function CancellationPolicyRuleItem({
  rule,
}: CancellationPolicyRuleItemProps) {
  const t = useTranslations("cancellation_policy");

  const deadline =
    rule.hours_before_checkin <= 0
      ? t("deadline_zero")
      : t("deadline", { hours: rule.hours_before_checkin });

  return (
    <li className="flex flex-col gap-1.5 rounded-[3px] border border-[#e7e7e7] px-3 py-2.5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-sm text-[#262626] dark:text-gray-200">
        {deadline}
      </span>

      <Badge
        variant="secondary"
        className="w-fit shrink-0 rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
      >
        {t("refund", {
          percentage: formatRefundPercentage(rule.refund_percentage),
        })}
      </Badge>
    </li>
  );
}
