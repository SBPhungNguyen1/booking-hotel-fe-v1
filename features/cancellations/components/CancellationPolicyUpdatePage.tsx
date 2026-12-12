"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useCancellation from "../hooks/use-cancellation";
import { extractCancellationPolicy } from "../utils/cancellation-response";
import CancellationPolicyForm from "./CancellationPolicyForm";

const CANCELLATION_POLICIES_URI = "/admin/cancellation-policies";

export default function CancellationPolicyUpdatePage() {
  const t = useTranslations("cancellation_policy_form");
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const policyId = params.id;

  const { useCancellationPolicyDetail } = useCancellation();
  const { data: policyResponse, isLoading, isError } =
    useCancellationPolicyDetail(policyId);

  const policy = extractCancellationPolicy(policyResponse);

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError || !policy) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">{t("load_error")}</p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(CANCELLATION_POLICIES_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back_to_policies")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() =>
            router.push(`${CANCELLATION_POLICIES_URI}/${policy.id}`)
          }
          className="shrink-0"
          aria-label={t("back_to_policies")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("update.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("update.subtitle")}
          </p>
        </div>
      </div>

      <CancellationPolicyForm policy={policy} />
    </div>
  );
}
