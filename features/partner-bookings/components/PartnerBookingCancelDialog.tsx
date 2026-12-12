"use client";

import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

import { formatAvailabilityDate } from "@/features/room-availability/utils/room-availability-format";
import { BookingStatusBadge } from "@/features/bookings/components/BookingStatusBadges";
import CancellationPolicySnapshot from "@/features/bookings/components/CancellationPolicySnapshot";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";

import { usePartnerBooking } from "../hooks/use-partner-booking";

interface PartnerBookingCancelDialogProps {
  booking: BookingCreateData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCancelled?: () => void;
}

export default function PartnerBookingCancelDialog({
  booking,
  open,
  onOpenChange,
  onCancelled,
}: PartnerBookingCancelDialogProps) {
  const t = useTranslations("partner_booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const { usePartnerBookingCancel } = usePartnerBooking();
  const cancelMutation = usePartnerBookingCancel();
  const isPending = cancelMutation.isPending;

  const hotelName = booking.hotels?.[0]?.name;

  const handleOpenChange = (value: boolean) => {
    if (!value && isPending) return;
    onOpenChange(value);
  };

  const handleConfirm = async () => {
    if (isPending) return;

    try {
      await cancelMutation.mutateAsync(booking.id);

      toast.add({
        type: "success",
        description: t("cancel.success"),
        priority: "high",
      });

      onOpenChange(false);
      onCancelled?.();
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook.
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 border-b px-6 py-5">
          <DialogTitle className="text-[#a80d18] dark:text-red-300">
            {t("cancel.title")}
          </DialogTitle>
          <DialogDescription>{t("cancel.description")}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <dl className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[#595959] dark:text-gray-400">
                {t("fields.booking_code")}
              </dt>
              <dd className="font-mono font-semibold text-[#1a1a1a] dark:text-gray-50">
                {booking.booking_code}
              </dd>
            </div>

            {hotelName && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="text-[#595959] dark:text-gray-400">
                  {t("fields.hotel")}
                </dt>
                <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
                  {hotelName}
                </dd>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[#595959] dark:text-gray-400">
                {t("fields.guest_name")}
              </dt>
              <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
                {booking.guest_name}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[#595959] dark:text-gray-400">
                {t("fields.check_in")}
              </dt>
              <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
                {formatAvailabilityDate(booking.check_in_date, locale)}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[#595959] dark:text-gray-400">
                {t("fields.check_out")}
              </dt>
              <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
                {formatAvailabilityDate(booking.check_out_date, locale)}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[#595959] dark:text-gray-400">
                {t("fields.booking_status")}
              </dt>
              <dd>
                <BookingStatusBadge status={booking.status} />
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-[#003580] dark:text-gray-100">
              {t("detail.cancellation_policy")}
            </h3>
            <CancellationPolicySnapshot
              snapshot={booking.cancellation_policy_snapshot}
            />
          </div>

          <div className="flex items-start gap-2 rounded-[3px] bg-[#fff8e6] p-3 text-xs leading-relaxed text-[#7a5b00] dark:bg-[#febb02]/10 dark:text-[#ffd873]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{t("cancel.warning")}</p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#e7e7e7] px-6 py-4 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            {tc("actions.cancel")}
          </Button>

          <Button
            type="button"
            disabled={isPending}
            aria-busy={isPending}
            onClick={() => void handleConfirm()}
            className="bg-[#d4111e] text-white hover:bg-[#a80d18]"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("cancel.cancelling")}
              </>
            ) : (
              t("cancel.confirm")
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
