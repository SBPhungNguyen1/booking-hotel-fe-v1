"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

import usePartner from "../hooks/use-partner";
import PartnerUpdateForm from "./PartnerUpdateForm";

const PARTNERS_URI = "/admin/partners";

export default function PartnerUpdatePage() {
  const t = useTranslations("index");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const partnerId = params.id;

  const { usePartnerDetail } = usePartner();

  const { data: partnerResponse, isLoading, isError } =
    usePartnerDetail(partnerId);

  if (isLoading) {
    return (
      <div className="p-5 text-sm text-gray-500">
        {t("partner_form.loading_partner")}
      </div>
    );
  }

  if (isError || !partnerResponse?.data) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-destructive">
          {t("partner_form.load_partner_error")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(PARTNERS_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("partner_form.back_to_partners")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(PARTNERS_URI)}
          className="shrink-0"
          aria-label={t("partner_form.back_to_partners")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("partner_form.update.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("partner_form.update.subtitle")}
          </p>
        </div>
      </div>

      {/* Only render after partner detail is available */}
      <PartnerUpdateForm partner={partnerResponse.data} />
    </div>
  );
}
