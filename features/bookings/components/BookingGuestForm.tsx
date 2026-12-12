"use client";

import type { FormEvent } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Loader2, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ErrorInput from "@/components/ErrorInput";

import type { BookingCreateFormValues } from "../types/booking.type";

interface BookingGuestFormProps {
  form: UseFormReturn<BookingCreateFormValues>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isSubmitting: boolean;
  canSubmit: boolean;
  /** Shown under the submit button when submission is blocked by the latest quote. */
  hint?: string;
}

export default function BookingGuestForm({
  form,
  onSubmit,
  isSubmitting,
  canSubmit,
  hint,
}: BookingGuestFormProps) {
  const t = useTranslations("customer_booking");

  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5"
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <UserRound className="h-5 w-5 text-[#0071c2]" />
        {t("guest_form.title")}
      </h2>
      <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
        {t("guest_form.description")}
      </p>

      <div className="mt-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="booking-guest-name">{t("guest_form.name")}</Label>
          <Input
            id="booking-guest-name"
            type="text"
            autoComplete="name"
            placeholder={t("guest_form.name_placeholder")}
            aria-invalid={!!errors.guest_name}
            {...register("guest_name")}
          />
          <ErrorInput inputError={errors.guest_name} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-guest-email">{t("guest_form.email")}</Label>
          <Input
            id="booking-guest-email"
            type="email"
            autoComplete="email"
            placeholder={t("guest_form.email_placeholder")}
            aria-invalid={!!errors.guest_email}
            {...register("guest_email")}
          />
          <ErrorInput inputError={errors.guest_email} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-guest-phone">{t("guest_form.phone")}</Label>
          <Input
            id="booking-guest-phone"
            type="tel"
            autoComplete="tel"
            placeholder={t("guest_form.phone_placeholder")}
            aria-invalid={!!errors.guest_phone}
            {...register("guest_phone")}
          />
          <ErrorInput inputError={errors.guest_phone} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-special-requests">
            {t("guest_form.special_requests")}
          </Label>
          <Textarea
            id="booking-special-requests"
            placeholder={t("guest_form.special_requests_placeholder")}
            aria-invalid={!!errors.special_requests}
            {...register("special_requests")}
          />
          <ErrorInput inputError={errors.special_requests} />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || !canSubmit}
        aria-busy={isSubmitting}
        className="mt-6 w-full bg-[#0071c2] text-white hover:bg-[#005999]"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t("create.submitting")}
          </>
        ) : (
          t("create.submit_booking")
        )}
      </Button>

      {hint && !isSubmitting && (
        <p className="mt-3 text-center text-xs text-[#d4111e] dark:text-red-300">
          {hint}
        </p>
      )}
    </form>
  );
}
