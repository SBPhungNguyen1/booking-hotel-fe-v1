"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, CalendarSearch, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import usePublicRoom from "@/features/public-rooms/hooks/use-public-room";
import { PublicRoomQuery } from "@/features/public-rooms/types/public-room.type";
import type { PublicRoomItem } from "@/features/public-rooms/types/public-room.type";

import { AuthService } from "@/api/auth-service";
import { buildBookingCreatePath } from "@/features/bookings/utils/booking-format";

import useRoomAvailability from "../hooks/use-room-availability";
import type { AvailabilityCheckFormValues } from "../types/room-availability.type";
import {
  addDaysToDateParam,
  getStayNights,
  getTodayDateParam,
  isDateParam,
} from "../utils/room-availability-format";

import AvailabilityCheckResults from "./AvailabilityCheckResults";
import AvailabilitySearchForm from "./AvailabilitySearchForm";
import RoomAvailabilityCalendar from "./RoomAvailabilityCalendar";

interface RoomAvailabilitySectionProps {
  hotelId: string;
  hotelName: string;
  room: PublicRoomItem;
  initialCheckInDate?: string;
  initialCheckOutDate?: string;
  initialRooms?: number;
  initialAdults?: number;
  initialChildren?: number;
}

interface StayRange {
  checkInDate?: string;
  checkOutDate?: string;
}

const clampInteger = (value: number | undefined, min: number, max: number) => {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value as number)));
};

const resolveInitialStay = (
  checkInDate?: string,
  checkOutDate?: string
): StayRange => {
  const today = getTodayDateParam();
  const checkIn =
    isDateParam(checkInDate) && checkInDate >= today ? checkInDate : today;

  const checkOut =
    isDateParam(checkOutDate) && getStayNights(checkIn, checkOutDate) > 0
      ? checkOutDate
      : addDaysToDateParam(checkIn, 7);

  return { checkInDate: checkIn, checkOutDate: checkOut };
};

export default function RoomAvailabilitySection({
  hotelId,
  hotelName,
  room,
  initialCheckInDate,
  initialCheckOutDate,
  initialRooms,
  initialAdults,
  initialChildren,
}: RoomAvailabilitySectionProps) {
  const t = useTranslations("public_room_availability");
  const tc = useTranslations("common");

  const [stay, setStay] = useState<StayRange>(() =>
    resolveInitialStay(initialCheckInDate, initialCheckOutDate)
  );
  const [lastPayload, setLastPayload] =
    useState<AvailabilityCheckFormValues | null>(null);

  const defaultQuantity = clampInteger(initialRooms, 1, 10);
  const defaultAdults = clampInteger(initialAdults, 1, 10);
  const defaultChildren = clampInteger(initialChildren, 0, 10);

  const { usePublicRoomList } = usePublicRoom();
  const roomListQuery = useMemo(() => {
    const query = new PublicRoomQuery();
    query.page = 1;
    query.limit = 50;
    query.sort_by = "created_at";
    query.sort_order = "ASC";
    query.is_active = true;
    return query;
  }, []);

  const {
    data: roomListResponse,
    isLoading: roomsLoading,
    isError: roomsError,
    refetch: refetchRooms,
  } = usePublicRoomList(hotelId, roomListQuery);

  const rooms = useMemo(() => {
    const items = roomListResponse?.data?.items ?? [];
    if (items.some((item) => item.id === room.id)) return items;
    return [room, ...items];
  }, [room, roomListResponse]);

  const { useAvailabilityCheck } = useRoomAvailability();
  const checkMutation = useAvailabilityCheck();

  const hasValidStay = Boolean(
    isDateParam(stay.checkInDate) &&
      isDateParam(stay.checkOutDate) &&
      getStayNights(stay.checkInDate, stay.checkOutDate) > 0
  );

  const handleDatesChange = (range: StayRange) => {
    setStay(range);
  };

  const handleSubmit = (values: AvailabilityCheckFormValues) => {
    setLastPayload(values);
    checkMutation.mutate(values);
  };

  const handleRetry = () => {
    if (lastPayload) {
      checkMutation.mutate(lastPayload);
    }
  };

  const lastVariables = checkMutation.variables;
  const result =
    checkMutation.isSuccess && checkMutation.data?.data
      ? checkMutation.data.data
      : undefined;

  const resultMatchesStay =
    Boolean(result) &&
    lastVariables?.check_in_date === stay.checkInDate &&
    lastVariables?.check_out_date === stay.checkOutDate;

  const errorMatchesStay =
    checkMutation.isError &&
    lastPayload?.check_in_date === stay.checkInDate &&
    lastPayload?.check_out_date === stay.checkOutDate;

  // Only an available result for the currently displayed stay can proceed
  // to booking. Unauthenticated users go through login with the booking
  // review page as the return destination.
  const bookingHref =
    result && resultMatchesStay && result.is_available && lastVariables
      ? (() => {
          const createPath = buildBookingCreatePath(lastVariables, hotelName);
          return AuthService.getAccessToken()
            ? createPath
            : `/login?returnUrl=${encodeURIComponent(createPath)}`;
        })()
      : undefined;

  return (
    <section
      id="room-availability"
      className="scroll-mt-24 rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6"
    >
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
          <CalendarSearch className="h-5 w-5 text-[#0071c2]" />
          {t("section_title")}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#595959] dark:text-gray-400">
          {t("section_description")}
        </p>
      </div>

      <div className="mt-5">
        {hasValidStay &&
        isDateParam(stay.checkInDate) &&
        isDateParam(stay.checkOutDate) ? (
          <RoomAvailabilityCalendar
            hotelId={hotelId}
            roomId={room.id}
            checkInDate={stay.checkInDate}
            checkOutDate={stay.checkOutDate}
          />
        ) : (
          <p className="rounded-md border border-dashed border-[#b8d2f0] bg-[#f8fbff] px-4 py-6 text-center text-sm text-[#595959] dark:border-white/15 dark:bg-white/5 dark:text-gray-400">
            {t("select_dates_hint")}
          </p>
        )}
      </div>

      <div className="mt-5">
        <AvailabilitySearchForm
          hotelId={hotelId}
          hotelName={hotelName}
          rooms={rooms}
          roomsLoading={roomsLoading}
          roomsError={roomsError}
          onRetryRooms={() => void refetchRooms()}
          checkInDate={stay.checkInDate}
          checkOutDate={stay.checkOutDate}
          onDatesChange={handleDatesChange}
          defaultRoomId={room.id}
          defaultQuantity={defaultQuantity}
          defaultAdults={defaultAdults}
          defaultChildren={defaultChildren}
          onSubmit={handleSubmit}
          isSubmitting={checkMutation.isPending}
        />
      </div>

      {errorMatchesStay && (
        <div className="mt-4 flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("request_error")}</span>
          </div>

          {lastPayload && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
              disabled={checkMutation.isPending}
              className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>
          )}
        </div>
      )}

      {result && resultMatchesStay && (
        <div className="mt-5">
          <AvailabilityCheckResults
            data={result}
            hotelName={hotelName}
            bookingHref={bookingHref}
          />
        </div>
      )}
    </section>
  );
}
