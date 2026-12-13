"use client";

import { useLocale } from "next-intl";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";
import { PaymentStatusBadge } from "@/features/bookings/components/BookingStatusBadges";

import type { PaymentCardData } from "./PaymentCard";

export interface ConfirmCashPaymentDialogLabels {
  title: string;
  description: string;
  amount: string;
  currency: string;
  paymentStatus: string;
  createdAt: string;
  cancel: string;
  confirm: string;
  confirming: string;
}

interface ConfirmCashPaymentDialogProps {
  payment: PaymentCardData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  onConfirm: () => void;
  labels: ConfirmCashPaymentDialogLabels;
  currencyFallback?: string;
}

export default function ConfirmCashPaymentDialog({
  payment,
  open,
  onOpenChange,
  isPending,
  onConfirm,
  labels,
  currencyFallback,
}: ConfirmCashPaymentDialogProps) {
  const locale = useLocale();
  const currency = payment.currency || currencyFallback || undefined;

  const handleOpenChange = (value: boolean) => {
    if (!value && isPending) return;
    onOpenChange(value);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 border-b px-6 py-5">
          <DialogTitle className="text-[#003580] dark:text-white">
            {labels.title}
          </DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <dl className="divide-y divide-[#e7e7e7] text-sm dark:divide-white/10">
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
              <dt className="text-[#595959] dark:text-gray-400">
                {labels.amount}
              </dt>
              <dd className="text-lg font-bold text-[#003580] dark:text-white">
                {payment.amount
                  ? formatBookingMoney(payment.amount, currency)
                  : "—"}
              </dd>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
              <dt className="text-[#595959] dark:text-gray-400">
                {labels.currency}
              </dt>
              <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
                {currency || "—"}
              </dd>
            </div>

            {payment.status && (
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
                <dt className="text-[#595959] dark:text-gray-400">
                  {labels.paymentStatus}
                </dt>
                <dd>
                  <PaymentStatusBadge status={payment.status} />
                </dd>
              </div>
            )}

            {payment.created_at && (
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
                <dt className="text-[#595959] dark:text-gray-400">
                  {labels.createdAt}
                </dt>
                <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
                  {formatBookingDateTime(payment.created_at, locale)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#e7e7e7] px-6 py-4 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            {labels.cancel}
          </Button>

          <Button
            type="button"
            disabled={isPending}
            aria-busy={isPending}
            onClick={onConfirm}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {labels.confirming}
              </>
            ) : (
              labels.confirm
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
