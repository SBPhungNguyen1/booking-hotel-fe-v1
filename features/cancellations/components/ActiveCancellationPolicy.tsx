"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useCancellation from "../hooks/use-cancellation";
import CancellationPolicyRules from "./CancellationPolicyRules";

interface ActiveCancellationPolicyProps {
  className?: string;
}

/**
 * Public display of the single active global cancellation policy. It only reads
 * GET /api/cancellation-policies/active and never exposes management controls.
 */
export default function ActiveCancellationPolicy({
  className,
}: ActiveCancellationPolicyProps) {
  const t = useTranslations("cancellation_policy");
  const tc = useTranslations("common");

  const { useCancellationPolicyActive } = useCancellation();
  const { data, isLoading, isError, refetch } = useCancellationPolicyActive();

  const policy = data?.data;

  return (
    <section
      className={
        className ??
        "rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6"
      }
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <ShieldCheck className="h-5 w-5 text-[#0071c2] dark:text-[#6bb9f0]" />
        {t("title")}
      </h2>

      {isLoading ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-5 w-56 max-w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : isError ? (
        <div className="mt-4 flex flex-col gap-3 rounded-[3px] border border-[#f3c2c6] bg-[#fff5f6] p-3 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {t("load_error")}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      ) : !policy ? (
        <p className="mt-3 text-sm text-[#595959] dark:text-gray-400">
          {t("no_active_policy")}
        </p>
      ) : (
        <div className="mt-3 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-50">
              {policy.name}
            </h3>

            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#595959] dark:text-gray-400">
              {policy.description}
            </p>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold text-[#003580] dark:text-gray-100">
              {t("rules_title")}
            </h4>

            <CancellationPolicyRules rules={policy.rules ?? []} />
          </div>
        </div>
      )}
    </section>
  );
}
