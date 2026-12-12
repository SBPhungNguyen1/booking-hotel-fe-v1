"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

import CancellationPolicyForm from "./CancellationPolicyForm";

const CANCELLATION_POLICIES_URI = "/admin/cancellation-policies";

export default function CancellationPolicyCreatePage() {
  const t = useTranslations("cancellation_policy_form");
  const router = useRouter();

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(CANCELLATION_POLICIES_URI)}
          className="shrink-0"
          aria-label={t("back_to_policies")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("create.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("create.subtitle")}
          </p>
        </div>
      </div>

      <CancellationPolicyForm />
    </div>
  );
}
