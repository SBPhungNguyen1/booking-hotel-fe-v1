"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import usePartner from "../hooks/use-partner";
import {
  PartnerUpdateSchema,
  type PartnerItem,
  type PartnerUpdateFormValues,
} from "../types/partner.type";
import PartnerOwnerSelect from "./PartnerOwnerSelect";
import { createPartnerErrorMap } from "../utils/partner-validation";

const PARTNERS_URI = "/admin/partners";

interface PartnerUpdateFormProps {
  partner: PartnerItem;
}

export default function PartnerUpdateForm({ partner }: PartnerUpdateFormProps) {
  const t = useTranslations("index");
  const router = useRouter();

  const { usePartnerUpdate } = usePartner();
  const { mutate: updatePartner, isPending: isUpdating } = usePartnerUpdate();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<PartnerUpdateFormValues>({
    resolver: zodResolver(PartnerUpdateSchema, {
      error: createPartnerErrorMap(t),
    }),
    defaultValues: {
      user_id: partner.user_id,
      business_name: partner.business_name,
      business_phone: partner.business_phone,
      business_email: partner.business_email,
      tax_code: partner.tax_code,
    },
  });

  const selectedUserId = useWatch({
    control,
    name: "user_id",
  });

  const onSubmit = (data: PartnerUpdateFormValues) => {
    updatePartner(
      {
        id: partner.id,
        data,
      },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            description: t("partner_form.update.success"),
            priority: "high",
          });

          router.push(`${PARTNERS_URI}/${partner.id}`);
        },
      }
    );
  };

  return (
    <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Owner */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <UserRound className="h-5 w-5" />
            {t("partner_form.owner_information")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <PartnerOwnerSelect
                value={selectedUserId ?? ""}
                onChange={(value) =>
                  setValue("user_id", value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                error={errors.user_id}
                currentOwner={partner.user}
              />
            </div>
          </div>
        </div>

        {/* Business */}
        <div className="border-t border-[#e7e7e7] pt-5 dark:border-white/10">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <Building2 className="h-5 w-5" />
            {t("partner_form.business_information")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Business name */}
            <div className="space-y-1.5">
              <Label htmlFor="business_name">
                {t("partner_form.business_name")}
              </Label>

              <Input
                id="business_name"
                placeholder={t("partner_form.placeholders.business_name")}
                autoComplete="organization"
                {...register("business_name")}
              />

              <ErrorInput inputError={errors.business_name} />
            </div>

            {/* Business phone */}
            <div className="space-y-1.5">
              <Label htmlFor="business_phone">
                {t("partner_form.business_phone")}
              </Label>

              <Input
                id="business_phone"
                type="tel"
                maxLength={10}
                placeholder={t("partner_form.placeholders.business_phone")}
                autoComplete="tel"
                {...register("business_phone")}
              />

              <ErrorInput inputError={errors.business_phone} />
            </div>

            {/* Business email */}
            <div className="space-y-1.5">
              <Label htmlFor="business_email">
                {t("partner_form.business_email")}
              </Label>

              <Input
                id="business_email"
                type="email"
                placeholder={t("partner_form.placeholders.business_email")}
                autoComplete="email"
                {...register("business_email")}
              />

              <ErrorInput inputError={errors.business_email} />
            </div>

            {/* Tax code */}
            <div className="space-y-1.5">
              <Label htmlFor="tax_code">{t("partner_form.tax_code")}</Label>

              <Input
                id="tax_code"
                placeholder={t("partner_form.placeholders.tax_code")}
                {...register("tax_code")}
              />

              <ErrorInput inputError={errors.tax_code} />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-5 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isUpdating}
            onClick={() => router.push(`${PARTNERS_URI}/${partner.id}`)}
          >
            {t("cancel")}
          </Button>

          <Button
            type="submit"
            disabled={isUpdating}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isUpdating
              ? t("partner_form.updating")
              : t("partner_form.update.submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
