"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { formatAvailabilityDate } from "@/features/room-availability/utils/room-availability-format";
import { BookingStatusBadge } from "@/features/bookings/components/BookingStatusBadges";

import { usePaymentResult } from "../hooks/use-payment-result";
import { PaymentInfoRows } from "./PaymentSummary";

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 20;

const normalizeStatus = (status: string | undefined) =>
  status?.trim().toUpperCase() ?? "";

/**
 * Stripe success landing page (backend-configured STRIPE_SUCCESS_URL:
 * /bookings/payment/success?session_id={CHECKOUT_SESSION_ID}).
 *
 * The redirect is not proof of payment. This page only displays the state
 * fetched from the backend. While the payment is PENDING (the webhook may
 * not have been processed yet) it polls a limited number of times, stops at
 * a terminal state, and offers a manual refresh afterwards.
 */
export default function PaymentCheckoutSuccessPage() {
  const t = useTranslations("customer_booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const {
    payment,
    booking,
    bookingId,
    hasContext,
    isLoadingPayment,
    isPaymentError,
    refetchPayment,
    refetchAll,
  } = usePaymentResult();

  const [pollAttempts, setPollAttempts] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const status = normalizeStatus(payment?.status);
  const isPending = status === "PENDING";
  const isPollingExhausted = isPending && pollAttempts >= MAX_POLL_ATTEMPTS;

  useEffect(() => {
    if (!isPending || pollAttempts >= MAX_POLL_ATTEMPTS) return;

    const timer = setTimeout(() => {
      setPollAttempts((attempts) => attempts + 1);
      void refetchPayment();
    }, POLL_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [isPending, pollAttempts, refetchPayment]);

  const handleRefresh = async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);
    setPollAttempts(0);

    try {
      await refetchAll();
    } finally {
      setIsRefreshing(false);
    }
  };

  const shell = (children: React.ReactNode) => (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="rounded-md border border-[#e7e7e7] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
        {children}
      </div>
    </div>
  );

  if (!hasContext) {
    return shell(
      <div className="text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-[#7a5b00] dark:text-[#ffd873]" />
        <h1 className="mt-3 text-2xl font-bold text-[#003580] dark:text-white">
          {t("payment_result.unknown_title")}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#595959] dark:text-gray-400">
          {t("payment_result.unknown_description")}
        </p>

        <div className="mt-5">
          <Button
            nativeButton={false}
            render={<Link href="/customer/bookings" />}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("payment_result.go_my_bookings")}
          </Button>
        </div>
      </div>
    );
  }

  if (isLoadingPayment) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-10">
        <Skeleton className="mx-auto h-14 w-14 rounded-full" />
        <Skeleton className="mx-auto h-8 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isPaymentError || !payment) {
    return shell(
      <div className="text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-[#a80d18] dark:text-red-300" />
        <p className="mt-3 text-sm font-medium text-[#a80d18] dark:text-red-300">
          {t("payment_result.load_error")}
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleRefresh()}
            disabled={isRefreshing}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>

          <Button
            nativeButton={false}
            render={<Link href="/customer/bookings" />}
            variant="outline"
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("payment_result.go_my_bookings")}
          </Button>
        </div>
      </div>
    );
  }

  const hotelName = booking?.hotels?.[0]?.name;

  const header = (() => {
    switch (status) {
      case "SUCCESS":
        return {
          icon: (
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#008009] dark:text-emerald-300" />
          ),
          title: t("payment_result.success_title"),
          description: t("payment_result.success_description"),
        };
      case "FAILED":
        return {
          icon: (
            <XCircle className="mx-auto h-14 w-14 text-[#d4111e] dark:text-red-300" />
          ),
          title: t("payment_result.failed_title"),
          description: t("payment_result.failed_description"),
        };
      case "REFUNDED":
        return {
          icon: (
            <RotateCcw className="mx-auto h-14 w-14 text-[#5b2d8e] dark:text-violet-300" />
          ),
          title: t("payment_result.refunded_title"),
          description: t("payment_result.refunded_description"),
        };
      case "PENDING":
        return {
          icon: (
            <Loader2 className="mx-auto h-14 w-14 animate-spin text-[#0071c2] dark:text-[#6bb9f0]" />
          ),
          title: t("payment_result.pending_title"),
          description: isPollingExhausted
            ? t("payment_result.pending_still")
            : t("payment_result.pending_description"),
        };
      default:
        return {
          icon: (
            <AlertTriangle className="mx-auto h-14 w-14 text-[#7a5b00] dark:text-[#ffd873]" />
          ),
          title: t("payment_result.unknown_title"),
          description: t("payment_result.unknown_description"),
        };
    }
  })();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="text-center">
        {header.icon}
        <h1 className="mt-3 text-2xl font-bold text-[#003580] dark:text-white">
          {header.title}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#595959] dark:text-gray-400">
          {header.description}
        </p>
      </div>

      <section className="mt-6 rounded-md border border-[#e7e7e7] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
        {booking && (
          <div className="border-b border-[#e7e7e7] pb-4 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                  {t("fields.booking_code")}
                </p>
                <p className="mt-0.5 font-mono text-xl font-bold text-[#1a1a1a] dark:text-gray-50">
                  {booking.booking_code}
                </p>
              </div>
              <BookingStatusBadge status={booking.status} />
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              {hotelName && (
                <div className="flex items-start gap-2">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                      {t("fields.hotel")}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1a1a1a] dark:text-gray-50">
                      {hotelName}
                    </dd>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                    {t("fields.stay_dates")}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#1a1a1a] dark:text-gray-50">
                    {formatAvailabilityDate(booking.check_in_date, locale)}{" "}
                    → {formatAvailabilityDate(booking.check_out_date, locale)}
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        )}

        <div className={booking ? "mt-4" : undefined}>
          <PaymentInfoRows payment={payment} />
        </div>
      </section>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
        <Button
          nativeButton={false}
          render={<Link href="/customer/bookings" />}
          variant="outline"
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("payment_result.go_my_bookings")}
        </Button>

        {isPending && (
          <Button
            type="button"
            variant="outline"
            disabled={isRefreshing}
            aria-busy={isRefreshing}
            onClick={() => void handleRefresh()}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            {isRefreshing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("payment_result.refresh_status")}
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                {t("payment_result.refresh_status")}
              </>
            )}
          </Button>
        )}

        {bookingId && (
          <Button
            nativeButton={false}
            render={<Link href={`/customer/bookings/${bookingId}`} />}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {t("payment_result.view_booking")}
          </Button>
        )}
      </div>
    </div>
  );
}
