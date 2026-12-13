"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardList,
  RefreshCw,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";

import {
  BookingCreateSchema,
  type BookingCreateFormValues,
  type BookingQuoteData,
} from "../types/booking.type";
import { useBooking } from "../hooks/use-booking";
import { parseBookingIntent } from "../utils/booking-format";
import { createBookingErrorMap } from "../utils/booking-validation";
import BookingGuestForm from "./BookingGuestForm";
import BookingQuoteSummary from "./BookingQuoteSummary";

export default function BookingCreatePage() {
  const t = useTranslations("customer_booking");
  const tc = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const intent = useMemo(
    () => parseBookingIntent(new URLSearchParams(searchParamsString)),
    [searchParamsString]
  );

  const { useBookingQuote, useBookingCreate } = useBooking();
  const quoteMutation = useBookingQuote();
  const createMutation = useBookingCreate();

  const { mutate: requestQuote } = quoteMutation;

  useEffect(() => {
    if (intent) {
      requestQuote(intent.quote);
    }
  }, [intent, requestQuote]);

  const form = useForm<BookingCreateFormValues>({
    resolver: zodResolver(BookingCreateSchema, {
      error: createBookingErrorMap(t),
    }),
    defaultValues: intent
      ? {
          ...intent.quote,
          guest_name: "",
          guest_email: "",
          guest_phone: "",
          special_requests: "",
        }
      : undefined,
  });

  // The page instance is preserved across client-side navigations that only
  // change search params (e.g. back/forward to a previous create URL), while
  // RHF applies defaultValues only on mount. Re-sync the intent fields
  // whenever the URL intent changes so the submitted payload can never carry
  // dates/items from a previous attempt; typed guest details are preserved.
  const syncedParamsRef = useRef(searchParamsString);

  useEffect(() => {
    if (syncedParamsRef.current === searchParamsString) return;
    syncedParamsRef.current = searchParamsString;

    if (!intent) return;

    const guestValues = form.getValues([
      "guest_name",
      "guest_email",
      "guest_phone",
      "special_requests",
    ]);

    form.reset({
      ...intent.quote,
      guest_name: guestValues[0] ?? "",
      guest_email: guestValues[1] ?? "",
      guest_phone: guestValues[2] ?? "",
      special_requests: guestValues[3] ?? "",
    });
  }, [intent, searchParamsString, form]);

  // Only expose the quote that was requested for the current intent. A quote
  // from a previous set of URL params must never be displayed or submitted.
  const quoteForCurrentIntent =
    quoteMutation.isSuccess &&
    quoteMutation.variables &&
    JSON.stringify(quoteMutation.variables) ===
      JSON.stringify(intent?.quote)
      ? quoteMutation.data?.data
      : undefined;

  const quote = quoteForCurrentIntent;
  const isQuotePending = quoteMutation.isPending;
  const isCreatePending = createMutation.isPending;
  const canSubmit = Boolean(quote?.is_available) && !isCreatePending;

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!intent || isCreatePending) return;

    // Always re-quote right before creating so the booking is based on the
    // latest authoritative price and availability for these parameters.
    let freshQuote: BookingQuoteData | undefined;

    try {
      freshQuote = (await quoteMutation.mutateAsync(intent.quote)).data;
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook.
      return;
    }

    if (!freshQuote?.is_available) {
      toast.add({
        type: "error",
        description: t("create.quote_unavailable_submit"),
        priority: "high",
      });
      return;
    }

    const specialRequests = values.special_requests?.trim();

    try {
      // Intent fields always come from the current URL intent, never from
      // possibly-stale form state. Only guest fields are taken from the form.
      // No prices are sent: the backend calculates and persists all amounts.
      const response = await createMutation.mutateAsync({
        ...intent.quote,
        guest_name: values.guest_name,
        guest_email: values.guest_email,
        guest_phone: values.guest_phone,
        special_requests: specialRequests ? specialRequests : undefined,
      });

      router.push(`/customer/bookings/${response.data.id}/success`);
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook.
    }
  });

  if (!intent) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="flex items-center justify-center gap-2 text-base font-semibold text-[#a80d18] dark:text-red-300">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            {t("create.invalid_intent_title")}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#595959] dark:text-gray-400">
            {t("create.invalid_intent_description")}
          </p>

          <Button
            nativeButton={false}
            render={<Link href="/hotels" />}
            variant="outline"
            className="mt-5 border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("create.back_to_hotels")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <div>
        <h1 className="text-2xl font-bold text-[#003580] dark:text-white">
          {t("create.title")}
        </h1>
        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("create.subtitle")}
        </p>

        <ol className="mt-4 flex flex-wrap items-center gap-2 text-sm font-medium">
          <li className="inline-flex items-center gap-2 rounded-[3px] bg-[#0071c2] px-3 py-1.5 text-white">
            <ClipboardList className="h-4 w-4" />
            {t("create.step_review")}
          </li>
          <li aria-hidden="true" className="h-px w-6 bg-[#b8d2f0]" />
          <li className="inline-flex items-center gap-2 rounded-[3px] bg-[#ebf3ff] px-3 py-1.5 text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <UserRound className="h-4 w-4" />
            {t("create.step_guest")}
          </li>
        </ol>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          {isQuotePending && !quote ? (
            <div className="space-y-4 rounded-md border border-[#e7e7e7] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72 max-w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : quoteMutation.isError && !quote ? (
            <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {t("create.load_quote_error")}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => requestQuote(intent.quote)}
                className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            </div>
          ) : quote ? (
            <BookingQuoteSummary quote={quote} hotelName={intent.hotelName} />
          ) : null}
        </div>

        <BookingGuestForm
          form={form}
          onSubmit={(event) => void handleSubmit(event)}
          isSubmitting={isQuotePending || isCreatePending}
          canSubmit={canSubmit}
          hint={quote && !quote.is_available ? t("create.unavailable_hint") : undefined}
        />
      </div>
    </div>
  );
}
