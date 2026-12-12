"use client";

import { useTranslations } from "next-intl";

import type { CancellationPolicyRule } from "../types/cancellation.type";
import { sortCancellationRules } from "../utils/cancellation-format";
import CancellationPolicyRuleItem from "./CancellationPolicyRuleItem";

interface CancellationPolicyRulesProps {
  rules: CancellationPolicyRule[];
  className?: string;
}

/**
 * Public, read-only presentation of the cancellation rules. Rules are sorted by
 * display_order and every value comes from the API response.
 */
export default function CancellationPolicyRules({
  rules,
  className,
}: CancellationPolicyRulesProps) {
  const t = useTranslations("cancellation_policy");

  const sortedRules = sortCancellationRules(rules);

  if (sortedRules.length === 0) {
    return (
      <p className={className ?? "text-sm text-[#595959] dark:text-gray-400"}>
        {t("no_rules")}
      </p>
    );
  }

  return (
    <ul className={`space-y-2 ${className ?? ""}`}>
      {sortedRules.map((rule) => (
        <CancellationPolicyRuleItem key={rule.id} rule={rule} />
      ))}
    </ul>
  );
}
