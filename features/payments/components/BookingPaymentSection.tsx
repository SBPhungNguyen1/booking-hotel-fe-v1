"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  RefreshCw,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";

import type { BookingCreateData } from "@/features/bookings/types/booking.type";
import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";
import { PaymentStatusBadge } from "@/features/bookings/components/BookingStatusBadges";

import {
  PaymentInitiateSchema,
  type PaymentData,
} from "../types/payment.type";
import { usePayment } from "../hooks/use-payment";
import { getPaymentEligibility } from "../utils/payment-eligibility";
import { savePaymentResultContext } from "../utils/payment-result-context";

type CustomerPaymentMethod = "CASH" | "STRIPE";

const CUSTOMER_PAYMENT_METHODS: { value: CustomerPaymentMethod; icon: typeof Banknote }[] = [
  { value: "CASH", icon: Banknote },
  { value: "STRIPE", icon: CreditCard },
];

export function PaymentMethodLabel({ method }: { method: string }) {
  const t = useTranslations("customer_booking");
  const normalized = method.trim().toUpperCase();

  if (normalized === "CASH" || normalized === "STRIPE") {
    return <>{t(`payment.methods.${normalized}`)}</>;
  }

  return <>{method}</>;
}

function PaymentHistoryRow({ payment }: { payment: PaymentData }) {
  const t = useTranslations("customer_booking");
  const locale = useLocale();

  return (
    <li className="space-y-1.5 rounded-md border border-[#e7e7e7] p-3 dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#1a1a1a] dark:text-gray-50">
          <PaymentMethodLabel method={payment.payment_method} />
        </span>
        <PaymentStatusBadge status={payment.status} />
      </div>

      <dl className="space-y-1 text-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <dt className="text-[#595959] dark:text-gray-400">
            {t("fields.amount")}
          </dt>
          <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
            {formatBookingMoney(payment.amount, payment.currency)}
          </dd>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <dt className="text-[#595959] dark:text-gray-400">
            {t("fields.created_at")}
          </dt>
          <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
            {formatBookingDateTime(payment.created_at, locale)}
          </dd>
        </div>

        {payment.paid_at && (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <dt className="text-[#595959] dark:text-gray-400">
              {t("fields.paid_at")}
            </dt>
            <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
              {formatBookingDateTime(payment.paid_at, locale)}
            </dd>
          </div>
        )}

        {payment.transaction_reference && (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <dt className="text-[#595959] dark:text-gray-400">
              {t("fields.transaction_reference")}
            </dt>
            <dd className="max-w-full break-all text-right font-mono text-xs font-medium text-[#1a1a1a] dark:text-gray-50">
              {payment.transaction_reference}
            </dd>
          </div>
        )}
      </dl>
    </li>
  );
}

interface BookingPaymentSectionProps {
  booking: Pick<
    BookingCreateData,
    "id" | "status" | "expires_at" | "total_amount" | "currency"
  >;
  /** Payment history is shown on booking pages; result pages can hide it. */
  showHistory?: boolean;
}

/**
 * Customer payment initiation + history for one booking. Reuses the
 * existing payment API/hook (POST /api/bookings/{id}/payments and
 * GET /api/bookings/{id}/payments). Only CASH and STRIPE are offered.
 * Amount and currency are never sent from the frontend; they are read
 * from the booking returned by the backend.
 */
export default function BookingPaymentSection({
  booking,
  showHistory = true,
}: BookingPaymentSectionProps) {
  const t = useTranslations("customer_booking");
  const tc = useTranslations("common");

  const [selectedMethod, setSelectedMethod] =
    useState<CustomerPaymentMethod>("CASH");

  const { usePaymentInitiate, useBookingPayments } = usePayment();
  const initiateMutation = usePaymentInitiate();
  const paymentsQuery = useBookingPayments(booking.id);

  const payments = paymentsQuery.data?.data;
  const eligibility = getPaymentEligibility(booking, payments);
  const isInitiating = initiateMutation.isPending;

  const pendingPayment = eligibility.pendingPayment;
  const pendingMethod = pendingPayment?.payment_method
    ?.trim()
    .toUpperCase();

  const handleInitiate = async () => {
    if (isInitiating || !eligibility.canInitiate) return;

    const parsed = PaymentInitiateSchema.safeParse({
      payment_method: selectedMethod,
    });
    if (!parsed.success) return;

    try {
      const response = await initiateMutation.mutateAsync({
        bookingId: booking.id,
        data: parsed.data,
      });
      const initiated = response.data;

      if (parsed.data.payment_method === "STRIPE") {
        const paymentUrl = initiated.payment_url?.trim();

        if (!paymentUrl) {
          toast.add({
            type: "error",
            description: t("payment.missing_payment_url"),
            priority: "high",
          });
          return;
        }

        // The backend success/cancel URLs carry no internal ids, so keep
        // them for the result pages to load the real payment state.
        savePaymentResultContext({
          paymentId: initiated.payment_id,
          bookingId: booking.id,
        });
        window.location.assign(paymentUrl);
        return;
      }

      // CASH: no redirect. The booking is confirmed by the backend, but the
      // payment itself stays PENDING until the property collects the cash.
      toast.add({
        type: "success",
        description: t("payment.cash_success"),
        priority: "high",
      });
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook, which
      // also re-syncs booking/payment queries (e.g. after a 409).
    }
  };

  const handleContinuePayment = () => {
    if (!pendingPayment?.payment_url?.trim() || isInitiating) return;

    savePaymentResultContext({
      paymentId: pendingPayment.id,
      bookingId: booking.id,
    });
    window.location.assign(pendingPayment.payment_url.trim());
  };

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <Wallet className="h-5 w-5 text-[#0071c2]" />
        {t("payment.title")}
      </h2>

      <div className="mt-4">
        {paymentsQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : paymentsQuery.isError ? (
          <div className="flex flex-col gap-3 rounded-[3px] bg-[#fff5f6] p-3 text-sm text-[#a80d18] dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {t("payment.load_payments_error")}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void paymentsQuery.refetch()}
              className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>
          </div>
        ) : eligibility.canInitiate ? (
          <div>
            <p className="text-sm text-[#595959] dark:text-gray-400">
              {t("payment.description")}
            </p>

            <RadioGroup
              value={selectedMethod}
              disabled={isInitiating}
              onValueChange={(value) => {
                if (value === "CASH" || value === "STRIPE") {
                  setSelectedMethod(value);
                }
              }}
              aria-label={t("payment.method_label")}
              className="mt-4 gap-3"
            >
              {CUSTOMER_PAYMENT_METHODS.map(({ value, icon: Icon }) => {
                const selected = selectedMethod === value;

                return (
                  <div
                    key={value}
                    className={`flex items-start gap-3 rounded-md border p-3 transition-colors sm:p-4 ${
                      selected
                        ? "border-[#0071c2] bg-[#ebf3ff] dark:border-[#6bb9f0] dark:bg-[#0071c2]/15"
                        : "border-[#e7e7e7] bg-white hover:border-[#b8d2f0] dark:border-white/10 dark:bg-transparent dark:hover:border-white/25"
                    }`}
                  >
                    <RadioGroupItem
                      id={`payment-method-${value.toLowerCase()}`}
                      value={value}
                      disabled={isInitiating}
                      className="mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <Label
                        htmlFor={`payment-method-${value.toLowerCase()}`}
                        className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#1a1a1a] dark:text-gray-50"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#0071c2]" />
                        {t(`payment.methods.${value}`)}
                      </Label>
                      <p className="mt-1 text-xs leading-relaxed text-[#595959] dark:text-gray-400">
                        {value === "CASH"
                          ? t("payment.method_cash_hint")
                          : t("payment.method_stripe_hint")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </RadioGroup>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-[#e7e7e7] pt-3 dark:border-white/10">
              <span className="text-sm font-semibold text-[#003580] dark:text-white">
                {t("payment.total_to_pay")}
              </span>
              <span className="text-lg font-bold text-[#003580] dark:text-white">
                {formatBookingMoney(booking.total_amount, booking.currency)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#595959] dark:text-gray-400">
              {t("payment.amount_note")}
            </p>

            <Button
              type="button"
              disabled={isInitiating}
              aria-busy={isInitiating}
              onClick={() => void handleInitiate()}
              className="mt-4 w-full bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isInitiating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("payment.initiating")}
                </>
              ) : (
                t("payment.initiate")
              )}
            </Button>
          </div>
        ) : eligibility.reason === "ALREADY_PAID" ? (
          <div className="flex items-start gap-2 rounded-[3px] bg-[#e6f4ea] p-3 text-sm text-[#006400] dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{t("payment.already_paid_notice")}</p>
          </div>
        ) : eligibility.reason === "PENDING_EXISTS" && pendingPayment ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-[3px] bg-[#fff8e6] p-3 text-sm text-[#7a5b00] dark:bg-[#febb02]/10 dark:text-[#ffd873]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {pendingMethod === "CASH"
                  ? t("payment.cash_pending_notice")
                  : pendingMethod === "STRIPE"
                    ? t("payment.stripe_pending_notice")
                    : t("payment.pending_notice")}
              </p>
            </div>

            {pendingMethod === "STRIPE" &&
              pendingPayment.payment_url?.trim() && (
                <Button
                  type="button"
                  disabled={isInitiating}
                  onClick={handleContinuePayment}
                  className="w-full bg-[#0071c2] text-white hover:bg-[#005999]"
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  {t("payment.continue_stripe")}
                </Button>
              )}
          </div>
        ) : eligibility.reason === "BOOKING_EXPIRED" ? (
          <div className="flex items-start gap-2 rounded-[3px] bg-[#eeeeee] p-3 text-sm text-[#595959] dark:bg-white/10 dark:text-gray-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{t("payment.expired_notice")}</p>
          </div>
        ) : eligibility.reason === "BOOKING_NOT_PAYABLE" ? (
          <div className="flex items-start gap-2 rounded-[3px] bg-[#eeeeee] p-3 text-sm text-[#595959] dark:bg-white/10 dark:text-gray-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{t("payment.not_payable_notice")}</p>
          </div>
        ) : null}
      </div>

      {showHistory && (
        <div className="mt-6 border-t border-[#e7e7e7] pt-4 dark:border-white/10">
          <h3 className="text-sm font-bold text-[#003580] dark:text-white">
            {t("payment.history_title")}
          </h3>

          {paymentsQuery.isLoading ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : paymentsQuery.isError ? (
            <p className="mt-2 text-sm text-[#a80d18] dark:text-red-300">
              {t("payment.load_payments_error")}
            </p>
          ) : !payments || payments.length === 0 ? (
            <p className="mt-2 text-sm text-[#595959] dark:text-gray-400">
              {t("payment.no_payments")}
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {payments.map((payment) => (
                <PaymentHistoryRow key={payment.id} payment={payment} />
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
