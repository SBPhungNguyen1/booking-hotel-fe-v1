"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Building2, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import usePartner from "../hooks/use-partner";
import {
  PartnerAdminSchema,
  type PartnerAdminFormValues,
} from "../types/partner.type";
import PartnerOwnerSelect from "./PartnerOwnerSelect";
import { createPartnerErrorMap } from "../utils/partner-validation";

const PARTNERS_URI = "/admin/partners";

export default function PartnerCreatePage() {
  const t = useTranslations("index");
  const router = useRouter();

  const { usePartnerAdminCreate } = usePartner();
  const { mutate: createPartner, isPending } = usePartnerAdminCreate();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<PartnerAdminFormValues>({
    resolver: zodResolver(PartnerAdminSchema, {
      error: createPartnerErrorMap(t),
    }),
    defaultValues: {
      user_id: "",
      business_name: "",
      business_phone: "",
      business_email: "",
      tax_code: "",
    },
  });

  const selectedUserId = useWatch({
    control,
    name: "user_id",
  });

  const onSubmit = (data: PartnerAdminFormValues) => {
    createPartner(data, {
      onSuccess: () => {
        toast.add({
          type: "success",
          description: t("partner_form.create.success"),
          priority: "high",
        });

        router.push(PARTNERS_URI);
      },
    });
  };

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
            {t("partner_form.create.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("partner_form.create.subtitle")}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >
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
                <Label htmlFor="tax_code">
                  {t("partner_form.tax_code")}
                </Label>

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
              disabled={isPending}
              onClick={() => router.push(PARTNERS_URI)}
            >
              {t("cancel")}
            </Button>

            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending
                ? t("partner_form.creating")
                : t("partner_form.create.submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
