"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileText,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";
import { refreshAuthSession } from "@/features/auth/session/auth-session";
import { getDefaultLandingPath } from "@/lib/auth/roles";

import usePartner from "../hooks/use-partner";
import { syncPartnerSession } from "../utils/partner-registration";
import {
  PartnerCreateSchema,
  type PartnerCreateFormValues,
} from "../types/partner.type";
import { createPartnerErrorMap } from "../utils/partner-validation";

const BOOKING_BLUE = "#0071c2";

export default function PartnerRegisterPage() {
  const t = useTranslations("partner_register");
  const tForm = useTranslations("partner_form");
  const tc = useTranslations("common");
  const router = useRouter();

  const { usePartnerCreate } = usePartner();
  const {
    mutate: createPartner,
    isPending,
    isSuccess,
    isError,
    data: registrationResult,
  } = usePartnerCreate();

  const [isRetryingSync, setIsRetryingSync] = useState(false);
  const isSessionSyncFailed =
    isSuccess && registrationResult?.sessionSynced === false;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PartnerCreateFormValues>({
    resolver: zodResolver(PartnerCreateSchema, {
      error: createPartnerErrorMap(tForm),
    }),
    defaultValues: {
      business_name: "",
      business_phone: "",
      business_email: "",
      tax_code: "",
    },
  });

  const onSubmit = (data: PartnerCreateFormValues) => {
    createPartner(data, {
      onSuccess: (result) => {
        if (result.sessionSynced) {
          toast.add({
            type: "success",
            description: t("success_toast"),
            priority: "high",
          });
          router.replace(getDefaultLandingPath(result.user.roles));
          return;
        }

        toast.add({
          type: "warning",
          description: t("sync_warning_toast"),
          priority: "high",
        });
      },
    });
  };

  const handleRetrySync = async () => {
    setIsRetryingSync(true);

    try {
      const sync = await syncPartnerSession(refreshAuthSession);

      if (!sync.sessionSynced) {
        toast.add({
          type: "warning",
          description: t("sync_warning_toast"),
          priority: "high",
        });
        return;
      }

      toast.add({
        type: "success",
        description: t("success_toast"),
        priority: "high",
      });
      router.replace(getDefaultLandingPath(sync.user.roles));
    } finally {
      setIsRetryingSync(false);
    }
  };

  const steps = [
    {
      title: t("step_one_title"),
      description: t("step_one_description"),
    },
    {
      title: t("step_two_title"),
      description: t("step_two_description"),
    },
    {
      title: t("step_three_title"),
      description: t("step_three_description"),
    },
  ];

  return (
    <div className="flex min-h-svh flex-col bg-[#ebf3ff] dark:bg-[#0f172a]">
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start lg:py-12">
        {/* Explanation */}
        <section className="text-[#1a1a1a] dark:text-gray-100">
          <span className="inline-flex items-center gap-2 rounded-[3px] bg-[#003580] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            <Building2 className="h-3.5 w-3.5" />
            {t("badge")}
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-tight text-[#003580] dark:text-white sm:text-4xl">
            {t("title")}
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#334155] dark:text-gray-300">
            {t("subtitle")}
          </p>

          <ol className="mt-6 space-y-4">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: BOOKING_BLUE }}
                >
                  {index + 1}
                </span>

                <div>
                  <p className="font-semibold text-[#003580] dark:text-white">
                    {step.title}
                  </p>

                  <p className="mt-1 text-sm leading-relaxed text-[#475569] dark:text-gray-400">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex items-start gap-3 rounded-md border border-[#c9ddf5] bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0071c2]" />

            <p className="text-sm leading-relaxed text-[#334155] dark:text-gray-300">
              {t("login_hint")}
            </p>
          </div>
        </section>

        {/* Form / success */}
        <section className="w-full rounded-md bg-white p-5 shadow-[0_4px_18px_rgba(0,53,128,0.12)] dark:bg-[#1c1f26] sm:p-6">
          {isSessionSyncFailed ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff4e0] text-[#7a5b00]">
                <AlertTriangle className="h-8 w-8" />
              </div>

              <h2 className="mt-4 text-xl font-bold text-[#003580] dark:text-white">
                {t("sync_warning_title")}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#595959] dark:text-gray-400">
                {t("sync_warning_description")}
              </p>

              <Button
                type="button"
                onClick={handleRetrySync}
                disabled={isRetryingSync}
                className="mt-6 w-full bg-[#0071c2] text-white hover:bg-[#005999]"
              >
                {isRetryingSync ? t("retrying_sync") : t("retry_sync")}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/login")}
                className="mt-3 w-full"
              >
                {t("sign_in_again")}
              </Button>
            </div>
          ) : isSuccess ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e6f4e7] text-[#008009]">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <h2 className="mt-4 text-xl font-bold text-[#003580] dark:text-white">
                {t("success_title")}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#595959] dark:text-gray-400">
                {t("success_description")}
              </p>

              <Button
                type="button"
                onClick={() =>
                  router.push(
                    registrationResult?.sessionSynced
                      ? getDefaultLandingPath(registrationResult.user.roles)
                      : "/"
                  )
                }
                className="mt-6 w-full bg-[#0071c2] text-white hover:bg-[#005999]"
              >
                {t("go_to_partner_portal")}
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-bold text-[#003580] dark:text-white">
                {t("form_title")}
              </h2>

              <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
                {t("form_subtitle")}
              </p>

              <form
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="mt-5 space-y-4"
              >
                {/* Business name */}
                <div className="space-y-1.5">
                  <Label htmlFor="business_name">
                    {tForm("business_name")}
                  </Label>

                  <Input
                    id="business_name"
                    placeholder={tForm("placeholders.business_name")}
                    autoComplete="organization"
                    {...register("business_name")}
                  />

                  <ErrorInput inputError={errors.business_name} />
                </div>

                {/* Business phone */}
                <div className="space-y-1.5">
                  <Label htmlFor="business_phone">
                    {tForm("business_phone")}
                  </Label>

                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

                    <Input
                      id="business_phone"
                      type="tel"
                      maxLength={10}
                      placeholder={tForm("placeholders.business_phone")}
                      autoComplete="tel"
                      className="pl-9"
                      {...register("business_phone")}
                    />
                  </div>

                  <ErrorInput inputError={errors.business_phone} />
                </div>

                {/* Business email */}
                <div className="space-y-1.5">
                  <Label htmlFor="business_email">
                    {tForm("business_email")}
                  </Label>

                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

                    <Input
                      id="business_email"
                      type="email"
                      placeholder={tForm("placeholders.business_email")}
                      autoComplete="email"
                      className="pl-9"
                      {...register("business_email")}
                    />
                  </div>

                  <ErrorInput inputError={errors.business_email} />
                </div>

                {/* Tax code */}
                <div className="space-y-1.5">
                  <Label htmlFor="tax_code">{tForm("tax_code")}</Label>

                  <div className="relative">
                    <FileText className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

                    <Input
                      id="tax_code"
                      placeholder={tForm("placeholders.tax_code")}
                      className="pl-9"
                      {...register("tax_code")}
                    />
                  </div>

                  <ErrorInput inputError={errors.tax_code} />
                </div>

                {isError && (
                  <p className="rounded-[3px] bg-[#fde8ea] px-3 py-2 text-sm font-medium text-[#a80d18]">
                    {t("error")}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full text-base font-semibold text-white"
                  style={{ backgroundColor: BOOKING_BLUE }}
                >
                  {isPending ? t("submitting") : t("submit")}
                </Button>

                <p className="text-center text-xs leading-relaxed text-[#595959] dark:text-gray-400">
                  {t("terms_hint")}
                </p>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
