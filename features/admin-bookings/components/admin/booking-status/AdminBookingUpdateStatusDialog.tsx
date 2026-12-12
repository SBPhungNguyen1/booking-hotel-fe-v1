"use client";

import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import { useAdminBooking } from "@/features/admin-bookings/hooks/use-admin-booking";
import type {
  AdminBookingUpdateStatusFormValues,
} from "@/features/admin-bookings/types/admin-booking.type";
import { AdminBookingUpdateStatusSchema } from "@/features/admin-bookings/types/admin-booking.type";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";
import {
  availableTargetStatuses,
  canCancelBooking,
  canCompleteBooking,
} from "@/features/admin-bookings/utils/admin-booking-eligibility";
import { BookingStatusBadge } from "@/features/bookings/components/BookingStatusBadges";

interface AdminBookingUpdateStatusDialogProps {
  booking: BookingCreateData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmed?: (status: "CANCELLED" | "COMPLETED") => void;
}

export default function AdminBookingUpdateStatusDialog({
  booking,
  open,
  onOpenChange,
  onConfirmed,
}: AdminBookingUpdateStatusDialogProps) {
  const t = useTranslations("admin_booking");
  const tBookingStatus = useTranslations("customer_booking");
  const tc = useTranslations("common");

  const {
    status: bookingStatus,
    check_in_date: checkInDate,
    check_out_date: checkOutDate,
    payment_status: paymentStatus,
  } = booking;

  const targets = useMemo(
    () =>
      availableTargetStatuses({
        status: bookingStatus,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        payment_status: paymentStatus,
      }),
    [bookingStatus, checkInDate, checkOutDate, paymentStatus]
  );

  const canCancel = useMemo(
    () =>
      canCancelBooking({
        status: bookingStatus,
        check_in_date: checkInDate,
        payment_status: paymentStatus,
      }),
    [bookingStatus, checkInDate, paymentStatus]
  );

  const canComplete = useMemo(
    () =>
      canCompleteBooking({
        status: bookingStatus,
        check_out_date: checkOutDate,
      }),
    [bookingStatus, checkOutDate]
  );

  const defaultStatus = targets[0] ?? "CANCELLED";

  const {
    useAdminBookingUpdateStatus,
  } = useAdminBooking();
  const updateStatusMutation = useAdminBookingUpdateStatus();
  const isPending = updateStatusMutation.isPending;

  const form = useForm<AdminBookingUpdateStatusFormValues>({
    resolver: zodResolver(AdminBookingUpdateStatusSchema),
    defaultValues: {
      status: defaultStatus,
      reason: "",
    },
  });

  const { reset } = form;

  useEffect(() => {
    if (!open) return;

    reset({
      status: defaultStatus,
      reason: "",
    });
  }, [open, booking.id, defaultStatus, reset]);

  const selectedStatus = useWatch({
    control: form.control,
    name: "status",
  });

  const { register, formState, handleSubmit } = form;
  const { errors } = formState;

  const isSubmitDisabled = isPending || targets.length === 0;

  const handleClose = () => {
    if (isPending) return;
    onOpenChange(false);
  };

  const unavailableReason = useMemo(() => {
    const status = bookingStatus?.trim().toUpperCase();
    const payment = paymentStatus?.trim().toUpperCase();

    if (
      status === "CANCELLED" ||
      status === "EXPIRED" ||
      status === "COMPLETED"
    ) {
      return t("status_update.cannot_complete_hint");
    }

    if (payment === "SUCCESS" && !canCancel) {
      return t("status_update.cannot_cancel_success_payment");
    }

    if (!canCancel && !canComplete) {
      return t("status_update.cannot_complete_hint");
    }

    return null;
  }, [bookingStatus, paymentStatus, canCancel, canComplete, t]);

  const onSubmit = async (values: AdminBookingUpdateStatusFormValues) => {
    if (isPending) return;

    try {
      await updateStatusMutation.mutateAsync({
        id: booking.id,
        data: values,
      });

      toast.add({
        type: "success",
        description: t("status_update.success"),
        priority: "high",
      });

      onOpenChange(false);
      onConfirmed?.(values.status);
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook.
    }
  };

  const confirmLabel =
    selectedStatus === "COMPLETED"
      ? t("status_update.completing")
      : t("status_update.cancelling");

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogHeader className="shrink-0 border-b px-6 py-5">
            <DialogTitle className="text-[#003580] dark:text-gray-50">
              {t("status_update.title")}
            </DialogTitle>
            <DialogDescription>
              {t("status_update.description", {
                bookingCode: booking.booking_code,
              })}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="text-[#595959] dark:text-gray-400">
                  {t("detail.fields.booking_code")}
                </dt>
                <dd className="font-mono font-semibold text-[#1a1a1a] dark:text-gray-50">
                  {booking.booking_code}
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="text-[#595959] dark:text-gray-400">
                  {t("detail.fields.status")}
                </dt>
                <dd>
                  <BookingStatusBadge status={booking.status} />
                </dd>
              </div>
            </div>

            {targets.length === 0 && unavailableReason && (
              <div className="flex items-start gap-2 rounded-[3px] bg-[#f3c2c6] px-3 py-2.5 text-xs leading-relaxed text-[#a80d18] dark:bg-red-500/10 dark:text-red-300">
                {unavailableReason}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-booking-status-target">
                  {t("status_update.target_status")}
                </Label>
                <p className="text-xs text-[#595959] dark:text-gray-400">
                  {t("status_update.target_status_hint")}
                </p>
                <Select
                  id="admin-booking-status-target"
                  value={selectedStatus}
                  onValueChange={(value) =>
                    form.setValue("status", value as "CANCELLED" | "COMPLETED")
                  }
                >
                  <SelectTrigger
                    id="admin-booking-status-trigger"
                    className="h-11 w-full"
                    aria-label={t("status_update.target_status")}
                    disabled={targets.length === 0 || isPending}
                  >
                    <SelectValue
                      placeholder={
                        targets.length === 0
                          ? t("status_update.cannot_complete")
                          : t("detail.fields.status")
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {targets.map((status) => (
                      <SelectItem key={status} value={status}>
                        {tBookingStatus(`status.${status}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-booking-status-reason">
                  {t("status_update.reason")}
                </Label>
                <Textarea
                  id="admin-booking-status-reason"
                  placeholder={t("status_update.reason_placeholder")}
                  aria-invalid={!!errors.reason}
                  {...register("reason")}
                />
                <ErrorInput inputError={errors.reason} />
              </div>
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
              disabled={isSubmitDisabled}
              aria-busy={isPending}
              className="bg-[#0071c2] text-white hover:bg-[#005999] disabled:opacity-40"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {confirmLabel}
                </>
              ) : (
                t("status_update.confirm")
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
