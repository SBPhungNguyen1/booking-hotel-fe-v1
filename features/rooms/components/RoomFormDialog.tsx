"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useRoom from "@/features/rooms/hooks/use-room";
import {
  RoomPartnerCreateSchema,
  RoomPartnerUpdateSchema,
  type RoomPartnerCreateFormValues,
  type RoomPartnerItem,
} from "@/features/rooms/types/room.type";

interface RoomFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: RoomPartnerItem | null;
  hotelId: string;
  onSuccess: () => void;
}

export function RoomFormDialog({
  open,
  onOpenChange,
  editing,
  hotelId,
  onSuccess,
}: RoomFormDialogProps) {
  const listT = useTranslations("room_list");
  const tc = useTranslations("common");

  const { useRoomCreate, useRoomUpdate } = useRoom();
  const { mutateAsync: createRoom, isPending: isCreating } = useRoomCreate();
  const { mutateAsync: updateRoom, isPending: isUpdating } = useRoomUpdate();

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoomPartnerCreateFormValues>({
    resolver: zodResolver(
      editing ? RoomPartnerUpdateSchema : RoomPartnerCreateSchema
    ),
    defaultValues: {
      name: "",
      description: "",
      max_adults: 1,
      max_children: 0,
      bed_type: "",
      room_size: 1,
      total_rooms: 1,
      base_price: 1000,
      currency: "",
    },
  });

  useEffect(() => {
    if (editing) {
      reset({
        name: editing.name,
        description: editing.description,
        max_adults: editing.max_adults,
        max_children: editing.max_children,
        bed_type: editing.bed_type,
        room_size: editing.room_size,
        total_rooms: editing.total_rooms,
        base_price: editing.base_price,
        currency: editing.currency,
      });
    } else {
      reset({
        name: "",
        description: "",
        max_adults: 1,
        max_children: 0,
        bed_type: "",
        room_size: 1,
        total_rooms: 1,
        base_price: 1000,
        currency: "",
      });
    }
  }, [editing, reset]);

  const handleOpenChange = (value: boolean) => {
    if (!value && isPending) return;
    onOpenChange(value);
  };

  const onSubmit = async (data: RoomPartnerCreateFormValues) => {
    try {
      if (editing) {
        await updateRoom({
          hotelId: editing.hotel_id,
          roomId: editing.id,
          data,
        });
        toast.add({
          type: "success",
          description: listT("update_success"),
          priority: "high",
        });
      } else {
        await createRoom({ hotelId, data });
        toast.add({
          type: "success",
          description: listT("create_success"),
          priority: "high",
        });
      }
      onOpenChange(false);
      onSuccess();
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hooks
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 border-b px-6 py-5">
          <DialogTitle className="text-[#003580] dark:text-white">
            {editing ? listT("edit_room") : listT("create_room")}
          </DialogTitle>
          <DialogDescription>{listT("form.title")}</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="min-h-0 flex-1 overflow-y-auto px-6 py-5"
        >
          {/* Basic information */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              {listT("form.basic_information")}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="room-name">{listT("form.name")}</Label>
                <Input
                  id="room-name"
                  placeholder={listT("form.name_placeholder")}
                  autoComplete="off"
                  {...register("name")}
                />
                <ErrorInput inputError={errors.name} />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="room-description">
                  {listT("form.description")}
                </Label>
                <Textarea
                  id="room-description"
                  placeholder={listT("form.description_placeholder")}
                  rows={3}
                  {...register("description")}
                />
                <ErrorInput inputError={errors.description} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="room-bed-type">{listT("form.bed_type")}</Label>
                <Input
                  id="room-bed-type"
                  placeholder={listT("form.bed_type_placeholder")}
                  autoComplete="off"
                  {...register("bed_type")}
                />
                <ErrorInput inputError={errors.bed_type} />
              </div>
            </div>
          </section>

          {/* Occupancy and capacity */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              {listT("form.occupancy")}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="room-max-adults">
                  {listT("form.max_adults")}
                </Label>
                <Input
                  id="room-max-adults"
                  type="number"
                  placeholder={listT("form.max_adults_placeholder")}
                  min="1"
                  {...register("max_adults", { valueAsNumber: true })}
                />
                <ErrorInput inputError={errors.max_adults} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="room-max-children">
                  {listT("form.max_children")}
                </Label>
                <Input
                  id="room-max-children"
                  type="number"
                  placeholder={listT("form.max_children_placeholder")}
                  min="0"
                  {...register("max_children", { valueAsNumber: true })}
                />
                <ErrorInput inputError={errors.max_children} />
              </div>
            </div>
          </section>

          {/* Room configuration */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              {listT("form.configuration")}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="room-size">{listT("form.room_size")}</Label>
                <Input
                  id="room-size"
                  type="number"
                  placeholder={listT("form.room_size_placeholder")}
                  min="1"
                  {...register("room_size", { valueAsNumber: true })}
                />
                <ErrorInput inputError={errors.room_size} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="room-total-rooms">
                  {listT("form.total_rooms")}
                </Label>
                <Input
                  id="room-total-rooms"
                  type="number"
                  placeholder={listT("form.total_rooms_placeholder")}
                  min="1"
                  {...register("total_rooms", { valueAsNumber: true })}
                />
                <ErrorInput inputError={errors.total_rooms} />
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              {listT("form.pricing")}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="room-base-price">
                  {listT("form.base_price")}
                </Label>
                <Input
                  id="room-base-price"
                  type="number"
                  placeholder={listT("form.base_price_placeholder")}
                  min="1000"
                  step="1000"
                  {...register("base_price", { valueAsNumber: true })}
                />
                <ErrorInput inputError={errors.base_price} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="room-currency">{listT("form.currency")}</Label>
                <Input
                  id="room-currency"
                  placeholder={listT("form.currency_placeholder")}
                  autoComplete="off"
                  {...register("currency")}
                />
                <ErrorInput inputError={errors.currency} />
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-5 dark:border-white/10 sm:flex-row sm:justify-end">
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
              {isPending ? listT("form.saving") : listT("form.save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
