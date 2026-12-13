"use client";

import { useLocale } from "next-intl";
import { Banknote, CreditCard, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";
import { PaymentStatusBadge } from "@/features/bookings/components/BookingStatusBadges";

import { isConfirmCashEligible } from "../../utils/confirm-cash-eligibility";

const METHOD_ICONS = {
  CASH: Banknote,
  STRIPE: CreditCard,
  MOMO: Smartphone,
} as const;

export interface PaymentCardData {
  payment_method?: string | null;
  amount?: string | null;
  currency?: string | null;
  status?: string | null;
  transaction_reference?: string | null;
  provider_reference?: string | null;
  created_at?: string | null;
  paid_at?: string | null;
  collected_at?: string | null;
  failure_reason?: string | null;
}

export interface PaymentCardLabels {
  paymentMethod: string;
  currency: string;
  createdAt: string;
  paidAt: string;
  collectedAt: string;
  transactionReference: string;
  failureReason: string;
  confirmCash: string;
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-1 text-sm">
      <dt className="text-[#595959] dark:text-gray-400">{label}</dt>
      <dd className="text-right font-medium text-[#1a1a1a] dark:text-gray-50">
        {children}
      </dd>
    </div>
  );
}

interface PaymentCardProps {
  payment: PaymentCardData;
  /** Method label already resolved by the caller (translated or raw). */
  methodLabel: string;
  labels: PaymentCardLabels;
  bookingStatus?: string;
  currencyFallback?: string;
  onConfirmRequest?: () => void;
}

export default function PaymentCard({
  payment,
  methodLabel,
  labels,
  bookingStatus,
  currencyFallback,
  onConfirmRequest,
}: PaymentCardProps) {
  const locale = useLocale();

  const normalizedMethod = payment.payment_method?.trim().toUpperCase() ?? "";
  const MethodIcon =
    normalizedMethod === "CASH"
      ? METHOD_ICONS.CASH
      : normalizedMethod === "MOMO"
        ? METHOD_ICONS.MOMO
        : METHOD_ICONS.STRIPE;
  const isCash = normalizedMethod === "CASH";

  const currency = payment.currency || currencyFallback || undefined;
  const reference =
    payment.transaction_reference || payment.provider_reference || undefined;

  const canConfirmCash =
    !!onConfirmRequest && isConfirmCashEligible(payment, bookingStatus);

  return (
    <li className="rounded-md border border-[#e7e7e7] p-4 dark:border-white/10">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] ${
              isCash
                ? "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/15 dark:text-emerald-300"
                : "bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
            }`}
          >
            <MethodIcon className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-[#1a1a1a] dark:text-gray-50">
              {methodLabel}
            </span>
            <span className="block text-lg font-bold text-[#003580] dark:text-white">
              {payment.amount
                ? formatBookingMoney(payment.amount, currency)
                : "—"}
            </span>
          </span>
        </span>
        {payment.status && <PaymentStatusBadge status={payment.status} />}
      </div>

      <dl className="mt-3 divide-y divide-[#e7e7e7] dark:divide-white/10">
        <InfoRow label={labels.paymentMethod}>{methodLabel}</InfoRow>
        <InfoRow label={labels.currency}>{currency || "—"}</InfoRow>
        {payment.created_at && (
          <InfoRow label={labels.createdAt}>
            {formatBookingDateTime(payment.created_at, locale)}
          </InfoRow>
        )}
        {payment.paid_at && (
          <InfoRow label={labels.paidAt}>
            {formatBookingDateTime(payment.paid_at, locale)}
          </InfoRow>
        )}
        {payment.collected_at && (
          <InfoRow label={labels.collectedAt}>
            {formatBookingDateTime(payment.collected_at, locale)}
          </InfoRow>
        )}
        {reference && (
          <InfoRow label={labels.transactionReference}>
            <span className="max-w-full break-all font-mono text-xs">
              {reference}
            </span>
          </InfoRow>
        )}
        {payment.failure_reason && (
          <InfoRow label={labels.failureReason}>
            <span className="whitespace-pre-line">
              {payment.failure_reason}
            </span>
          </InfoRow>
        )}
      </dl>

      {canConfirmCash && (
        <Button
          type="button"
          onClick={() => onConfirmRequest()}
          className="mt-4 w-full bg-[#0071c2] text-white hover:bg-[#005999] sm:w-auto"
        >
          <Banknote className="mr-2 h-4 w-4" />
          {labels.confirmCash}
        </Button>
      )}
    </li>
  );
}
