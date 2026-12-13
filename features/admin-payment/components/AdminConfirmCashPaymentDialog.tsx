"use client";

import { useTranslations } from "next-intl";

import { toast } from "@/components/ui/toast";

import type { PaymentData } from "@/features/payments/types/payment.type";
import ConfirmCashPaymentDialogShared from "@/features/payments/components/shared/ConfirmCashPaymentDialog";

import { useAdminPayment } from "../hooks/use-admin-payment";

interface AdminConfirmCashPaymentDialogProps {
  bookingId: string;
  payment: PaymentData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AdminConfirmCashPaymentDialog({
  bookingId,
  payment,
  open,
  onOpenChange,
}: AdminConfirmCashPaymentDialogProps) {
  const t = useTranslations("admin_booking");
  const tc = useTranslations("common");

  const { useAdminPaymentConfirmCash } = useAdminPayment();
  const confirmMutation = useAdminPaymentConfirmCash();
  const isPending = confirmMutation.isPending;

  const handleConfirm = async () => {
    if (!payment || isPending) return;

    try {
      await confirmMutation.mutateAsync({
        bookingId,
        paymentId: payment.id,
      });

      toast.add({
        type: "success",
        description: t("payments.confirm_cash_success"),
        priority: "high",
      });

      onOpenChange(false);
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook.
    }
  };

  if (!payment) return null;

  return (
    <ConfirmCashPaymentDialogShared
      payment={payment}
      open={open}
      onOpenChange={onOpenChange}
      isPending={isPending}
      onConfirm={() => void handleConfirm()}
      labels={{
        title: t("payments.confirm_cash_title"),
        description: t("payments.confirm_cash_description"),
        amount: t("payments.fields.amount"),
        currency: t("payments.fields.currency"),
        paymentStatus: t("payments.fields.payment_status"),
        createdAt: t("payments.fields.created_at"),
        cancel: tc("actions.cancel"),
        confirm: t("payments.confirm_cash_confirm"),
        confirming: t("payments.confirm_cash_confirming"),
      }}
    />
  );
}
