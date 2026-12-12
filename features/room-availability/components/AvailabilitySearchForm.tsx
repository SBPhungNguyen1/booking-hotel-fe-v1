"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  CalendarDays,
  Info,
  Loader2,
  Search,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import HotelDateRangePicker from "@/features/public-hotels/components/HotelDateRangePicker";
import type { PublicRoomItem } from "@/features/public-rooms/types/public-room.type";

import type { AvailabilityCheckFormValues } from "../types/room-availability.type";
import {
  getStayNights,
  isDateParam,
} from "../utils/room-availability-format";
import {
  validateAvailabilityCheck,
  type AvailabilityCheckErrors,
} from "../utils/room-availability-validation";

import AvailabilityRoomTypeSelector, {
  type AvailabilityRoomSelection,
} from "./AvailabilityRoomTypeSelector";

interface AvailabilitySearchFormProps {
  hotelId: string;
  hotelName: string;
  rooms: PublicRoomItem[];
  roomsLoading: boolean;
  roomsError: boolean;
  onRetryRooms?: () => void;
  checkInDate?: string;
  checkOutDate?: string;
  onDatesChange: (range: {
    checkInDate?: string;
    checkOutDate?: string;
  }) => void;
  defaultRoomId: string;
  defaultQuantity: number;
  defaultAdults: number;
  defaultChildren: number;
  onSubmit: (values: AvailabilityCheckFormValues) => void;
  isSubmitting: boolean;
}

const DEFAULT_NEW_ROOM: AvailabilityRoomSelection = {
  quantity: 1,
  adults: 2,
  children: 0,
};

export default function AvailabilitySearchForm({
  hotelId,
  hotelName,
  rooms,
  roomsLoading,
  roomsError,
  onRetryRooms,
  checkInDate,
  checkOutDate,
  onDatesChange,
  defaultRoomId,
  defaultQuantity,
  defaultAdults,
  defaultChildren,
  onSubmit,
  isSubmitting,
}: AvailabilitySearchFormProps) {
  const t = useTranslations("public_room_availability");

  const [selection, setSelection] = useState<
    Record<string, AvailabilityRoomSelection>
  >(() => ({
    [defaultRoomId]: {
      quantity: defaultQuantity,
      adults: defaultAdults,
      children: defaultChildren,
    },
  }));
  const [errors, setErrors] = useState<AvailabilityCheckErrors>({});

  const selectedCount = Object.keys(selection).length;
  const nights =
    isDateParam(checkInDate) && isDateParam(checkOutDate)
      ? getStayNights(checkInDate, checkOutDate)
      : 0;

  const clearErrors = () => setErrors({});

  const handleDatesChange = (range: {
    checkInDate?: string;
    checkOutDate?: string;
  }) => {
    clearErrors();
    onDatesChange(range);
  };

  const handleToggleRoom = (roomId: string, checked: boolean) => {
    clearErrors();
    setSelection((previous) => {
      if (!checked) {
        const next = { ...previous };
        delete next[roomId];
        return next;
      }

      return {
        ...previous,
        [roomId]: previous[roomId] ?? { ...DEFAULT_NEW_ROOM },
      };
    });
  };

  const handleChangeRoom = (
    roomId: string,
    field: keyof AvailabilityRoomSelection,
    value: number
  ) => {
    clearErrors();
    setSelection((previous) => {
      const current = previous[roomId];
      if (!current) return previous;

      return {
        ...previous,
        [roomId]: { ...current, [field]: value },
      };
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const items = rooms
      .filter((room) => selection[room.id])
      .map((room) => ({
        room_type_id: room.id,
        ...selection[room.id],
      }));

    const values: AvailabilityCheckFormValues = {
      hotel_id: hotelId,
      check_in_date: checkInDate ?? "",
      check_out_date: checkOutDate ?? "",
      items,
    };

    const validation = validateAvailabilityCheck(values);

    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    onSubmit(validation.data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#003580] dark:text-white">
            <Search className="h-4 w-4 text-[#0071c2]" />
            {t("form_title")}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#595959] dark:text-gray-400">
            {t("hotel_context", { name: hotelName })}
          </p>
        </div>

        <Badge
          variant="secondary"
          className="rounded-[3px] bg-[#ebf3ff] text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
        >
          {t("selected_room_types", { count: selectedCount })}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
            <CalendarDays className="h-3.5 w-3.5 text-[#0071c2]" />
            {t("stay_dates")}
          </span>

          <HotelDateRangePicker
            checkInDate={checkInDate}
            checkOutDate={checkOutDate}
            onChange={handleDatesChange}
          />

          {nights > 0 && (
            <p className="text-xs font-medium text-[#0071c2] dark:text-[#6bb9f0]">
              {t("nights_count", { count: nights })}
            </p>
          )}

          <p className="text-xs leading-relaxed text-[#595959] dark:text-gray-400">
            {t("checkout_exclusive_hint")}
          </p>

          {errors.dates && (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-xs font-medium text-destructive"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {t(`validation.${errors.dates}`)}
            </p>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-[3px] bg-[#f8fbff] p-3 text-xs leading-relaxed text-[#595959] dark:bg-white/5 dark:text-gray-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
          <p>{t("form_hint")}</p>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <div>
          <h4 className="text-sm font-bold text-[#003580] dark:text-white">
            {t("room_types_title")}
          </h4>
          <p className="mt-0.5 text-xs text-[#595959] dark:text-gray-400">
            {t("room_types_hint")}
          </p>
        </div>

        <AvailabilityRoomTypeSelector
          rooms={rooms}
          selected={selection}
          onToggle={handleToggleRoom}
          onChange={handleChangeRoom}
          isLoading={roomsLoading}
          isError={roomsError}
          onRetry={onRetryRooms}
        />

        {errors.items && (
          <p
            role="alert"
            className="flex items-start gap-1.5 text-xs font-medium text-destructive"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {t(`validation.${errors.items}`)}
          </p>
        )}

        {errors.form && (
          <p
            role="alert"
            className="flex items-start gap-1.5 text-xs font-medium text-destructive"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {t(`validation.${errors.form}`)}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#595959] dark:text-gray-400">
          {t("form_footer_hint")}
        </p>

        <Button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="w-full bg-[#0071c2] text-white hover:bg-[#005999] sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("checking")}
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              {t("check_availability")}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
