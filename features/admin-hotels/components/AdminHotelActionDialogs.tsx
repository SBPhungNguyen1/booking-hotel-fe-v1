"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";
import HotelConfirmDialog from "@/features/hotels/components/HotelConfirmDialog";

import {
  useApproveAdminHotel,
  useRejectAdminHotel,
  useRestoreAdminHotel,
  useSuspendAdminHotel,
} from "../hooks/use-admin-hotel";
import {
  HotelAdminRejectSchema,
  type HotelAdminRejectFormValues,
} from "../types/admin-hotel.type";
import type { AdminHotelAction } from "../utils/admin-hotel-options";

export interface AdminHotelActionTarget {
  id: string;
  name: string;
  action: AdminHotelAction;
}

interface AdminHotelActionDialogsProps {
  target: AdminHotelActionTarget | null;
  onClose: () => void;
}

export default function AdminHotelActionDialogs({
  target,
  onClose,
}: AdminHotelActionDialogsProps) {
  const t = useTranslations("admin_hotel_actions");

  const { mutateAsync: approveHotel, isPending: isApproving } =
    useApproveAdminHotel();
  const { mutateAsync: suspendHotel, isPending: isSuspending } =
    useSuspendAdminHotel();
  const { mutateAsync: restoreHotel, isPending: isRestoring } =
    useRestoreAdminHotel();

  const handleApprove = async () => {
    if (!target) return;

    await approveHotel(target.id);

    toast.add({
      type: "success",
      description: t("approve_success"),
      priority: "high",
    });

    onClose();
  };

  const handleSuspend = async () => {
    if (!target) return;

    await suspendHotel(target.id);

    toast.add({
      type: "success",
      description: t("suspend_success"),
      priority: "high",
    });

    onClose();
  };

  const handleRestore = async () => {
    if (!target) return;

    await restoreHotel(target.id);

    toast.add({
      type: "success",
      description: t("restore_success"),
      priority: "high",
    });

    onClose();
  };

  const hotelName = target?.name ?? "";

  return (
    <>
      {/* Approve */}
      <HotelConfirmDialog
        open={target?.action === "approve"}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        onConfirm={handleApprove}
        isLoading={isApproving}
        title={t("approve_title")}
        description={t("approve_description", { name: hotelName })}
        confirmLabel={t("approve_confirm")}
      />

      {/* Suspend */}
      <HotelConfirmDialog
        open={target?.action === "suspend"}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        onConfirm={handleSuspend}
        isLoading={isSuspending}
        title={t("suspend_title")}
        description={t("suspend_description", { name: hotelName })}
        confirmLabel={t("suspend_confirm")}
        destructive
      />

      {/* Restore */}
      <HotelConfirmDialog
        open={target?.action === "restore"}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        onConfirm={handleRestore}
        isLoading={isRestoring}
        title={t("restore_title")}
        description={t("restore_description", { name: hotelName })}
        confirmLabel={t("restore_confirm")}
      />

      {/* Reject */}
      <RejectHotelDialog
        open={target?.action === "reject"}
        hotel={target}
        onClose={onClose}
      />
    </>
  );
}

interface RejectHotelDialogProps {
  open: boolean;
  hotel: AdminHotelActionTarget | null;
  onClose: () => void;
}

function RejectHotelDialog({ open, hotel, onClose }: RejectHotelDialogProps) {
  const t = useTranslations("admin_hotel_actions");
  const tc = useTranslations("common");

  const { mutateAsync: rejectHotel, isPending: isRejecting } =
    useRejectAdminHotel();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HotelAdminRejectFormValues>({
    resolver: zodResolver(HotelAdminRejectSchema, {
      error: () => t("reject_reason_required"),
    }),
    defaultValues: {
      rejection_reason: "",
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    // The dialog stays open while the request is in flight; it only closes
    // after a successful submission or an explicit user cancel.
    if (!nextOpen && isRejecting) return;

    if (!nextOpen) {
      reset({ rejection_reason: "" });
      onClose();
    }
  };

  const onSubmit = async (data: HotelAdminRejectFormValues) => {
    if (!hotel) return;

    // Keep the dialog open on failure so the reason is not lost.
    await rejectHotel({ id: hotel.id, data });

    toast.add({
      type: "success",
      description: t("reject_success"),
      priority: "high",
    });

    reset({ rejection_reason: "" });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-md">
        <DialogHeader>
          <DialogTitle className="text-[#003580] dark:text-white">
            {t("reject_title")}
          </DialogTitle>

          <DialogDescription>
            {t("reject_description", { name: hotel?.name ?? "" })}
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="rejection_reason">{t("reject_reason_label")}</Label>

            <Textarea
              id="rejection_reason"
              rows={4}
              placeholder={t("reject_reason_placeholder")}
              disabled={isRejecting}
              aria-invalid={!!errors.rejection_reason}
              {...register("rejection_reason")}
            />

            <ErrorInput inputError={errors.rejection_reason} />
          </div>

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={isRejecting}
              onClick={() => handleOpenChange(false)}
              className="rounded-[3px] border-[#0071c2] text-[#0071c2]"
            >
              {tc("actions.cancel")}
            </Button>

            <Button
              type="submit"
              disabled={isRejecting}
              className="rounded-[3px] bg-[#d4111e] text-white hover:bg-[#a80d18]"
            >
              {isRejecting ? tc("actions.loading") : t("reject_confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
