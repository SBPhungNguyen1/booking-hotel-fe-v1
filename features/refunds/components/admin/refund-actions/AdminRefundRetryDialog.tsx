"use client";

import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";

import { formatBookingMoney } from "@/features/bookings/utils/booking-format";

import { useRefund } from "../../../hooks/use-refund";
import type { RefundData } from "../../../types/refund.type";
import { RefundStatusBadge } from "../../RefundStatusBadge";
import {
  invalidateRelatedBookingPaymentQueries,
  isApiConflict,
  refetchRefundQueriesAfterConflict,
} from "../../../utils/refund-mutation-helpers";

interface AdminRefundRetryDialogProps {
  refund: RefundData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmed?: () => void;
}

export default function AdminRefundRetryDialog({
  refund,
  open,
  onOpenChange,
  onConfirmed,
}: AdminRefundRetryDialogProps) {
  const t = useTranslations("admin_refund");
  const tc = useTranslations("common");
  const queryClient = useQueryClient();

  const { useRefundRetry } = useRefund();
  const retryMutation = useRefundRetry();
  const isPending = retryMutation.isPending;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    onOpenChange(nextOpen);
  };

  const handleConfirm = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();

    if (isPending) return;

    try {
      const response = await retryMutation.mutateAsync({ id: refund.id });

      invalidateRelatedBookingPaymentQueries(queryClient, refund.booking_id);

      toast.add({
        type: "success",
        description: t("retry.success", {
          status: t(`status.${response.data.status}`),
        }),
        priority: "high",
      });

      onOpenChange(false);
      onConfirmed?.();
    } catch (error) {
      if (isApiConflict(error)) {
        refetchRefundQueriesAfterConflict(queryClient, refund.id);
        invalidateRelatedBookingPaymentQueries(
          queryClient,
          refund.booking_id
        );
        onOpenChange(false);
      }
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#003580] dark:text-white">
            {t("retry.title")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("retry.description")}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <dl className="divide-y divide-[#e7e7e7] text-sm dark:divide-white/10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
            <dt className="text-[#595959] dark:text-gray-400">
              {t("detail.fields.refund_id")}
            </dt>
            <dd className="max-w-full break-all font-mono text-xs font-semibold text-[#1a1a1a] dark:text-gray-50">
              {refund.id}
            </dd>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
            <dt className="text-[#595959] dark:text-gray-400">
              {t("detail.fields.amount")}
            </dt>
            <dd className="text-lg font-bold text-[#003580] dark:text-white">
              {formatBookingMoney(refund.amount, refund.currency)}
            </dd>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
            <dt className="text-[#595959] dark:text-gray-400">
              {t("detail.fields.status")}
            </dt>
            <dd>
              <RefundStatusBadge status={refund.status} />
            </dd>
          </div>
        </dl>

        <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row">
          <AlertDialogCancel
            disabled={isPending}
            className="rounded-[3px] border-[#0071c2] text-[#0071c2]"
          >
            {tc("actions.cancel")}
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isPending}
            aria-busy={isPending}
            className="rounded-[3px] bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("retry.retrying")}
              </>
            ) : (
              t("retry.confirm")
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
