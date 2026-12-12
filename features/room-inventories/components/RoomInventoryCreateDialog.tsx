"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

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
  RoomInventoryCreateSchema,
  type RoomInventoryCreateFormValues,
} from "@/features/room-inventories/types/room-inventory.type";
import { getTodayDateParam } from "@/features/room-inventories/utils/room-inventory-format";
import { createRoomInventoryErrorMap } from "@/features/room-inventories/utils/room-inventory-validation";

interface RoomInventoryCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hotelId: string;
  roomId: string;
  onSuccess: () => void;
}

const emptyValues = (): RoomInventoryCreateFormValues => ({
  date: getTodayDateParam(),
  total_rooms: 1,
  price_per_night: "10000",
  is_closed: false,
});

export function RoomInventoryCreateDialog({
  open,
  onOpenChange,
  hotelId,
  roomId,
  onSuccess,
}: RoomInventoryCreateDialogProps) {
  const t = useTranslations("room_inventory_form");
  const tList = useTranslations("room_inventory_list");
  const tc = useTranslations("common");

  const { useRoomInventoryCreate } = useRoomInventory();
  const { mutateAsync: createInventory, isPending } = useRoomInventoryCreate();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<RoomInventoryCreateFormValues>({
    resolver: zodResolver(RoomInventoryCreateSchema, {
      error: createRoomInventoryErrorMap(t),
    }),
    defaultValues: emptyValues(),
  });

  useEffect(() => {
    if (open) {
      reset(emptyValues());
    }
  }, [open, reset]);

  const handleOpenChange = (value: boolean) => {
    if (!value && isPending) return;
    onOpenChange(value);
  };

  const onSubmit = async (data: RoomInventoryCreateFormValues) => {
    if (isPending) return;

    try {
      await createInventory({ hotelId, roomId, data });

      toast.add({
        type: "success",
        description: tList("create_success"),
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
            {t("create_title")}
          </DialogTitle>
          <DialogDescription>{t("create_description")}</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="min-h-0 flex-1 overflow-y-auto px-6 py-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="inventory-date">{t("date")}</Label>
              <Input
                id="inventory-date"
                type="date"
                aria-invalid={!!errors.date}
                {...register("date")}
              />
              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("date_hint")}
              </p>
              <ErrorInput inputError={errors.date} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inventory-total-rooms">
                {t("total_rooms")}
              </Label>
              <Input
                id="inventory-total-rooms"
                type="number"
                min="1"
                step="1"
                placeholder={t("total_rooms_placeholder")}
                aria-invalid={!!errors.total_rooms}
                {...register("total_rooms", { valueAsNumber: true })}
              />
              <ErrorInput inputError={errors.total_rooms} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="inventory-price">
                {t("price_per_night")}
              </Label>
              <Input
                id="inventory-price"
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
                      id="inventory-is-closed"
                      checked={field.value}
                      onCheckedChange={(value) => field.onChange(!!value)}
                    />
                    <div className="min-w-0">
                      <Label htmlFor="inventory-is-closed">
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
              disabled={isPending}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending ? t("creating") : t("create_submit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
