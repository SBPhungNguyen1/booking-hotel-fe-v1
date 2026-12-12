"use client";

import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { formatRefundPercentage } from "@/features/cancellations/utils/cancellation-format";

import type { BookingCancellationPolicySnapshot } from "../types/booking.type";

interface CancellationPolicySnapshotProps {
  snapshot: BookingCancellationPolicySnapshot | null | undefined;
}

/**
 * Renders the cancellation policy snapshot stored on the booking. This is
 * historical data from creation time and intentionally never replaced with
 * the currently active global policy.
 */
export default function CancellationPolicySnapshot({
  snapshot,
}: CancellationPolicySnapshotProps) {
  const t = useTranslations("customer_booking");
  const tPolicy = useTranslations("cancellation_policy");

  if (!snapshot) {
    return (
      <p className="text-sm text-[#595959] dark:text-gray-400">
        {t("detail.policy_snapshot_empty")}
      </p>
    );
  }

  const rules = [...(snapshot.rules ?? [])].sort(
    (a, b) =>
      a.displayOrder - b.displayOrder ||
      a.hoursBeforeCheckin - b.hoursBeforeCheckin
  );

  return (
    <div className="space-y-3">
      <div>
        <h4 className="flex items-center gap-2 text-sm font-semibold text-[#003580] dark:text-gray-100">
          <ShieldCheck className="h-4 w-4 text-[#0071c2] dark:text-[#6bb9f0]" />
          {snapshot.name}
        </h4>

        {snapshot.description?.trim() && (
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#595959] dark:text-gray-400">
            {snapshot.description}
          </p>
        )}
      </div>

      {rules.length === 0 ? (
        <p className="text-sm text-[#595959] dark:text-gray-400">
          {tPolicy("no_rules")}
        </p>
      ) : (
        <ul className="space-y-2">
          {rules.map((rule, index) => {
            const deadline =
              rule.hoursBeforeCheckin <= 0
                ? tPolicy("deadline_zero")
                : tPolicy("deadline", { hours: rule.hoursBeforeCheckin });

            return (
              <li
                key={`${rule.displayOrder}-${rule.hoursBeforeCheckin}-${index}`}
                className="flex flex-col gap-1.5 rounded-[3px] border border-[#e7e7e7] px-3 py-2.5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <span className="text-sm text-[#262626] dark:text-gray-200">
                  {deadline}
                </span>

                <Badge
                  variant="secondary"
                  className="w-fit shrink-0 rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
                >
                  {tPolicy("refund", {
                    percentage: formatRefundPercentage(rule.refundPercentage),
                  })}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
