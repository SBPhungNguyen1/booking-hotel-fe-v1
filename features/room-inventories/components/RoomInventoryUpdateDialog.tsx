"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Lock } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useRoomInventory from "@/features/room-inventories/hooks/use-room-inventory";
import {
  RoomInventoryUpdateSchema,
  type RoomInventoryItem,
  type RoomInventoryUpdateFormValues,
} from "@/features/room-inventories/types/room-inventory.type";
import { formatInventoryDate } from "@/features/room-inventories/utils/room-inventory-format";
import { createRoomInventoryErrorMap } from "@/features/room-inventories/utils/room-inventory-validation";

interface RoomInventoryUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hotelId: string;
  roomId: string;
  inventory: RoomInventoryItem | null;
  onSuccess: () => void;
}

const emptyValues: RoomInventoryUpdateFormValues = {
  total_rooms: 1,
  price_per_night: "10000",
  is_closed: false,
};

export function RoomInventoryUpdateDialog({
  open,
  onOpenChange,
  hotelId,
  roomId,
  inventory,
  onSuccess,
}: RoomInventoryUpdateDialogProps) {
  const t = useTranslations("room_inventory_form");
  const tList = useTranslations("room_inventory_list");
  const tc = useTranslations("common");

  const { useRoomInventoryUpdate } = useRoomInventory();
  const { mutateAsync: updateInventory, isPending } = useRoomInventoryUpdate();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<RoomInventoryUpdateFormValues>({
    resolver: zodResolver(RoomInventoryUpdateSchema, {
      error: createRoomInventoryErrorMap(t),
    }),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!open || !inventory) return;

    reset({
      total_rooms: inventory.total_rooms,
      price_per_night: inventory.price_per_night,
      is_closed: inventory.is_closed,
    });
  }, [open, inventory, reset]);

  const handleOpenChange = (value: boolean) => {
    if (!value && isPending) return;
    onOpenChange(value);
  };

  const onSubmit = async (data: RoomInventoryUpdateFormValues) => {
    if (isPending || !inventory) return;

    try {
      await updateInventory({
        hotelId,
        roomId,
        inventoryId: inventory.id,
        data,
      });

      toast.add({
        type: "success",
        description: tList("update_success"),
        priority: "high",
      });

      onOpenChange(false);
      onSuccess();
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook.
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="shrink-0 border-b px-6 py-5">
          <DialogTitle className="text-[#003580] dark:text-white">
            {t("update_title")}
          </DialogTitle>
          <DialogDescription>
            {inventory
              ? t("update_description", {
                  date: formatInventoryDate(inventory.date),
                })
              : t("update_description_fallback")}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="min-h-0 flex-1 overflow-y-auto px-6 py-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>{t("date")}</Label>
              <div className="flex h-11 items-center gap-2 rounded-[3px] border border-[#d1d9e6] bg-[#f8faff] px-3 text-sm font-medium text-[#1a1a1a] dark:border-white/15 dark:bg-[#1c1f26] dark:text-gray-100">
                <Lock className="h-4 w-4 shrink-0 text-[#595959] dark:text-gray-400" />
                <span>{inventory ? formatInventoryDate(inventory.date) : ""}</span>
              </div>
              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("date_locked_hint")}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inventory-update-total-rooms">
                {t("total_rooms")}
              </Label>
              <Input
                id="inventory-update-total-rooms"
                type="number"
                min="1"
                step="1"
                placeholder={t("total_rooms_placeholder")}
                aria-invalid={!!errors.total_rooms}
                {...register("total_rooms", { valueAsNumber: true })}
              />
              <ErrorInput inputError={errors.total_rooms} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inventory-update-price">
                {t("price_per_night")}
              </Label>
              <Input
                id="inventory-update-price"
                type="text"
                inputMode="decimal"
                placeholder={t("price_per_night_placeholder")}
                aria-invalid={!!errors.price_per_night}
                {...register("price_per_night")}
              />
              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("price_hint")}
              </p>
              <ErrorInput inputError={errors.price_per_night} />
            </div>

            <div className="sm:col-span-2">
              <Controller
                control={control}
                name="is_closed"
                render={({ field }) => (
                  <div className="flex items-start gap-3 rounded-[3px] border border-[#e7e7e7] p-3 dark:border-white/10">
                    <Checkbox
                      id="inventory-update-is-closed"
                      checked={field.value}
                      onCheckedChange={(value) => field.onChange(!!value)}
                    />
                    <div className="min-w-0">
                      <Label htmlFor="inventory-update-is-closed">
                        {t("is_closed")}
                      </Label>
                      <p className="mt-1 text-xs text-[#595959] dark:text-gray-400">
                        {t("is_closed_hint")}
                      </p>
                    </div>
                  </div>
                )}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-5 dark:border-white/10 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              {tc("actions.cancel")}
            </Button>

            <Button
              type="submit"
              disabled={isPending || !inventory}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending ? t("saving") : t("update_submit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
