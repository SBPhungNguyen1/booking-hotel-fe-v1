"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

import { formatBookingMoney } from "@/features/bookings/utils/booking-format";

import { useRefund } from "../../../hooks/use-refund";
import {
  RefundConfirmSchema,
  type RefundConfirmFormValues,
  type RefundData,
} from "../../../types/refund.type";
import { RefundStatusBadge } from "../../RefundStatusBadge";
import {
  invalidateRelatedBookingPaymentQueries,
  isApiConflict,
  refetchRefundQueriesAfterConflict,
} from "../../../utils/refund-mutation-helpers";

interface AdminRefundConfirmDialogProps {
  refund: RefundData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmed?: () => void;
}

export default function AdminRefundConfirmDialog({
  refund,
  open,
  onOpenChange,
  onConfirmed,
}: AdminRefundConfirmDialogProps) {
  const t = useTranslations("admin_refund");
  const tc = useTranslations("common");
  const queryClient = useQueryClient();

  const { useRefundConfirm } = useRefund();
  const confirmMutation = useRefundConfirm();
  const isPending = confirmMutation.isPending;

  const form = useForm<RefundConfirmFormValues>({
    resolver: zodResolver(RefundConfirmSchema),
    defaultValues: {
      manual_reference: "",
    },
  });

  const { reset } = form;
  const { errors } = form.formState;

  useEffect(() => {
    if (!open) return;

    reset({
      manual_reference: "",
    });
  }, [open, refund.id, reset]);

  const handleClose = () => {
    if (isPending) return;
    onOpenChange(false);
  };

  const onSubmit = async (values: RefundConfirmFormValues) => {
    if (isPending) return;

    const manualReference = values.manual_reference.trim();

    if (!manualReference) {
      form.setError("manual_reference", {
        type: "manual",
        message: t("confirm.manual_reference_required"),
      });
      return;
    }

    try {
      const response = await confirmMutation.mutateAsync({
        id: refund.id,
        data: { manual_reference: manualReference },
      });

      invalidateRelatedBookingPaymentQueries(queryClient, refund.booking_id);

      toast.add({
        type: "success",
        description: t("confirm.success", {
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
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-lg">
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader className="shrink-0 border-b px-6 py-5">
            <DialogTitle className="text-[#003580] dark:text-gray-50">
              {t("confirm.title")}
            </DialogTitle>
            <DialogDescription>{t("confirm.description")}</DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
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

            <div className="space-y-1.5">
              <Label htmlFor="admin-refund-manual-reference">
                {t("confirm.manual_reference")}
              </Label>
              <Input
                id="admin-refund-manual-reference"
                type="text"
                placeholder={t("confirm.manual_reference_placeholder")}
                aria-invalid={!!errors.manual_reference}
                disabled={isPending}
                {...form.register("manual_reference")}
              />
              {errors.manual_reference && (
                <p className="text-sm font-medium text-destructive">
                  {t("confirm.manual_reference_required")}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#e7e7e7] px-6 py-4 dark:border-white/10 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={handleClose}
            >
              {tc("actions.cancel")}
            </Button>

            <Button
              type="submit"
              disabled={isPending}
              aria-busy={isPending}
              className="bg-[#0071c2] text-white hover:bg-[#005999] disabled:opacity-40"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("confirm.confirming")}
                </>
              ) : (
                t("confirm.confirm")
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
