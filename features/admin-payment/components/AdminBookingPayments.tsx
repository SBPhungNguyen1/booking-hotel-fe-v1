"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import type { PaymentData } from "@/features/payments/types/payment.type";
import PaymentCard from "@/features/payments/components/shared/PaymentCard";

import { useAdminPayment } from "../hooks/use-admin-payment";
import AdminConfirmCashPaymentDialog from "./AdminConfirmCashPaymentDialog";

interface AdminBookingPaymentsProps {
  bookingId: string;
  bookingStatus: string;
}

export default function AdminBookingPayments({
  bookingId,
  bookingStatus,
}: AdminBookingPaymentsProps) {
  const t = useTranslations("admin_booking");
  const tc = useTranslations("common");

  const [selectedPayment, setSelectedPayment] =
    useState<PaymentData | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const { useAdminBookingPayments } = useAdminPayment();
  const paymentsQuery = useAdminBookingPayments(bookingId);
  const payments = paymentsQuery.data?.data;

  const handleConfirmRequest = (payment: PaymentData) => {
    setSelectedPayment(payment);
    setIsConfirmOpen(true);
  };

  const resolveMethodLabel = (method: string): string => {
    const normalized = method?.trim().toUpperCase() ?? "";
    if (
      normalized === "CASH" ||
      normalized === "STRIPE" ||
      normalized === "MOMO"
    ) {
      return t(`payments.methods.${normalized}`);
    }
    return method || "—";
  };

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <Wallet className="h-5 w-5 text-[#0071c2]" />
        {t("payments.title")}
      </h2>
      <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
        {t("payments.description")}
      </p>

      <div className="mt-4">
        {paymentsQuery.isLoading ? (
          <div className="space-y-3" aria-busy="true">
            <p className="sr-only">{t("payments.loading")}</p>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : paymentsQuery.isError ? (
          <div className="flex flex-col gap-3 rounded-[3px] bg-[#fff5f6] p-3 text-sm text-[#a80d18] dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {t("payments.load_error")}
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
        ) : !payments || payments.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-[#d1d9e6] p-6 text-center dark:border-white/15">
            <Wallet className="h-8 w-8 text-[#0071c2]" />
            <p className="text-sm font-semibold text-[#1a1a1a] dark:text-gray-50">
              {t("payments.empty_title")}
            </p>
            <p className="text-sm text-[#595959] dark:text-gray-400">
              {t("payments.empty_description")}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {payments.map((payment) => (
              <PaymentCard
                key={payment.id}
                payment={payment}
                methodLabel={resolveMethodLabel(payment.payment_method)}
                bookingStatus={bookingStatus}
                onConfirmRequest={() => handleConfirmRequest(payment)}
                labels={{
                  paymentMethod: t("payments.fields.payment_method"),
                  currency: t("payments.fields.currency"),
                  createdAt: t("payments.fields.created_at"),
                  paidAt: t("payments.fields.paid_at"),
                  collectedAt: t("payments.fields.collected_at"),
                  transactionReference: t(
                    "payments.fields.transaction_reference"
                  ),
                  failureReason: t("payments.fields.failure_reason"),
                  confirmCash: t("payments.confirm_cash"),
                }}
              />
            ))}
          </ul>
        )}
      </div>

      <AdminConfirmCashPaymentDialog
        bookingId={bookingId}
        payment={selectedPayment}
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
      />
    </section>
  );
}
