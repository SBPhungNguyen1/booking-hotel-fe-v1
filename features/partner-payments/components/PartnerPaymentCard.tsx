"use client";

import { useTranslations } from "next-intl";

import type { PaymentData } from "@/features/payments/types/payment.type";
import PaymentCard from "@/features/payments/components/shared/PaymentCard";

interface PartnerPaymentCardProps {
  payment: PaymentData;
  bookingStatus: string;
  onConfirmRequest: (payment: PaymentData) => void;
}

export default function PartnerPaymentCard({
  payment,
  bookingStatus,
  onConfirmRequest,
}: PartnerPaymentCardProps) {
  const t = useTranslations("partner_booking");

  const normalizedMethod = payment.payment_method?.trim().toUpperCase() ?? "";
  const knownMethod =
    normalizedMethod === "CASH" ||
    normalizedMethod === "STRIPE" ||
    normalizedMethod === "MOMO"
      ? normalizedMethod
      : null;

  const methodLabel = knownMethod
    ? t(`payments.methods.${knownMethod}`)
    : (payment.payment_method ?? "—");

  return (
    <PaymentCard
      payment={payment}
      methodLabel={methodLabel}
      bookingStatus={bookingStatus}
      onConfirmRequest={() => onConfirmRequest(payment)}
      labels={{
        paymentMethod: t("payments.fields.payment_method"),
        currency: t("payments.fields.currency"),
        createdAt: t("payments.fields.created_at"),
        paidAt: t("payments.fields.paid_at"),
        collectedAt: t("payments.fields.collected_at"),
        transactionReference: t("payments.fields.transaction_reference"),
        failureReason: t("payments.fields.failure_reason"),
        confirmCash: t("payments.confirm_cash"),
      }}
    />
  );
}
