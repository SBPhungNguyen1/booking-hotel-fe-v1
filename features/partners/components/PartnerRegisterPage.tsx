"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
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

import usePartner from "../hooks/use-partner";
import {
  PartnerCreateSchema,
  type PartnerCreateFormValues,
} from "../types/partner.type";
import { createPartnerErrorMap } from "../utils/partner-validation";

const BOOKING_BLUE = "#0071c2";

export default function PartnerRegisterPage() {
  const t = useTranslations("index");
  const router = useRouter();

  const { usePartnerCreate } = usePartner();
  const {
    mutate: createPartner,
    isPending,
    isSuccess,
    isError,
  } = usePartnerCreate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PartnerCreateFormValues>({
    resolver: zodResolver(PartnerCreateSchema, {
      error: createPartnerErrorMap(t),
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
      onSuccess: () => {
        toast.add({
          type: "success",
          description: t("partner_register.success_toast"),
          priority: "high",
        });
      },
    });
  };

  const steps = [
    {
      title: t("partner_register.step_one_title"),
      description: t("partner_register.step_one_description"),
    },
    {
      title: t("partner_register.step_two_title"),
      description: t("partner_register.step_two_description"),
    },
    {
      title: t("partner_register.step_three_title"),
      description: t("partner_register.step_three_description"),
    },
  ];

  return (
    <div className="flex min-h-svh flex-col bg-[#ebf3ff] dark:bg-[#0f172a]">
      {/* Public header */}
      <header className="bg-[#003580] text-white shadow-sm">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-white"
          >
            Booking
            <span style={{ color: "#6bb9f0" }}>.com</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-white/90 transition-colors hover:text-white"
          >
            {t("partner_register.home")}
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start lg:py-12">
        {/* Explanation */}
        <section className="text-[#1a1a1a] dark:text-gray-100">
          <span className="inline-flex items-center gap-2 rounded-[3px] bg-[#003580] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            <Building2 className="h-3.5 w-3.5" />
            {t("partner_register.badge")}
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-tight text-[#003580] dark:text-white sm:text-4xl">
            {t("partner_register.title")}
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#334155] dark:text-gray-300">
            {t("partner_register.subtitle")}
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
              {t("partner_register.login_hint")}
            </p>
          </div>
        </section>

        {/* Form / success */}
        <section className="w-full rounded-md bg-white p-5 shadow-[0_4px_18px_rgba(0,53,128,0.12)] dark:bg-[#1c1f26] sm:p-6">
          {isSuccess ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e6f4e7] text-[#008009]">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <h2 className="mt-4 text-xl font-bold text-[#003580] dark:text-white">
                {t("partner_register.success_title")}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#595959] dark:text-gray-400">
                {t("partner_register.success_description")}
              </p>

              <Button
                type="button"
                onClick={() => router.push("/")}
                className="mt-6 w-full bg-[#0071c2] text-white hover:bg-[#005999]"
              >
                {t("partner_register.back_home")}
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-bold text-[#003580] dark:text-white">
                {t("partner_register.form_title")}
              </h2>

              <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
                {t("partner_register.form_subtitle")}
              </p>

              <form
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="mt-5 space-y-4"
              >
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

                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

                    <Input
                      id="business_phone"
                      type="tel"
                      maxLength={10}
                      placeholder={t(
                        "partner_form.placeholders.business_phone"
                      )}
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
                    {t("partner_form.business_email")}
                  </Label>

                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

                    <Input
                      id="business_email"
                      type="email"
                      placeholder={t(
                        "partner_form.placeholders.business_email"
                      )}
                      autoComplete="email"
                      className="pl-9"
                      {...register("business_email")}
                    />
                  </div>

                  <ErrorInput inputError={errors.business_email} />
                </div>

                {/* Tax code */}
                <div className="space-y-1.5">
                  <Label htmlFor="tax_code">
                    {t("partner_form.tax_code")}
                  </Label>

                  <div className="relative">
                    <FileText className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

                    <Input
                      id="tax_code"
                      placeholder={t("partner_form.placeholders.tax_code")}
                      className="pl-9"
                      {...register("tax_code")}
                    />
                  </div>

                  <ErrorInput inputError={errors.tax_code} />
                </div>

                {isError && (
                  <p className="rounded-[3px] bg-[#fde8ea] px-3 py-2 text-sm font-medium text-[#a80d18]">
                    {t("partner_register.error")}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full text-base font-semibold text-white"
                  style={{ backgroundColor: BOOKING_BLUE }}
                >
                  {isPending
                    ? t("partner_register.submitting")
                    : t("partner_register.submit")}
                </Button>

                <p className="text-center text-xs leading-relaxed text-[#595959] dark:text-gray-400">
                  {t("partner_register.terms_hint")}
                </p>
              </form>
            </>
          )}
        </section>
      </main>

      <footer className="bg-[#003580] px-4 py-4 text-center text-xs text-white/80">
        {t("footer.copyright", { year: new Date().getFullYear() })}
      </footer>
    </div>
  );
}
