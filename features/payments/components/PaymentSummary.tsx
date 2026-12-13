"use client";

import { useLocale, useTranslations } from "next-intl";

import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";
import { PaymentStatusBadge } from "@/features/bookings/components/BookingStatusBadges";

import type { PaymentData } from "../types/payment.type";
import { PaymentMethodLabel } from "./BookingPaymentSection";

function PaymentInfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5 text-sm">
      <dt className="text-[#595959] dark:text-gray-400">{label}</dt>
      <dd className="text-right font-medium text-[#1a1a1a] dark:text-gray-50">
        {children}
      </dd>
    </div>
  );
}

/**
 * Payment fields exactly as returned by the backend (amount, currency,
 * status, paid time, transaction reference). Provider-internal references
 * such as the Stripe session id are deliberately not shown.
 */
export function PaymentInfoRows({ payment }: { payment: PaymentData }) {
  const t = useTranslations("customer_booking");
  const locale = useLocale();

  return (
    <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
      <PaymentInfoRow label={t("fields.payment_method")}>
        <PaymentMethodLabel method={payment.payment_method} />
      </PaymentInfoRow>

      <PaymentInfoRow label={t("fields.payment_status")}>
        <PaymentStatusBadge status={payment.status} />
      </PaymentInfoRow>

      <PaymentInfoRow label={t("fields.amount")}>
        {formatBookingMoney(payment.amount, payment.currency)}
      </PaymentInfoRow>

      <PaymentInfoRow label={t("fields.created_at")}>
        {formatBookingDateTime(payment.created_at, locale)}
      </PaymentInfoRow>

      {payment.paid_at && (
        <PaymentInfoRow label={t("fields.paid_at")}>
          {formatBookingDateTime(payment.paid_at, locale)}
        </PaymentInfoRow>
      )}

      {payment.transaction_reference && (
        <PaymentInfoRow label={t("fields.transaction_reference")}>
          <span className="max-w-full break-all font-mono text-xs">
            {payment.transaction_reference}
          </span>
        </PaymentInfoRow>
      )}
    </dl>
  );
}
