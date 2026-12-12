import type { BookingCreateData } from "@/features/bookings/types/booking.type";
import {
  getTodayDateParam,
  isDateParam,
} from "@/features/room-availability/utils/room-availability-format";
import { isBookingCancellable } from "@/features/bookings/utils/booking-format";

const COMPLETABLE_STATUSES = ["PENDING", "CONFIRMED"];

export const canCancelBooking = (
  booking: Pick<
    BookingCreateData,
    "status" | "check_in_date" | "payment_status"
  >
): boolean => {
  if (!isBookingCancellable(booking)) return false;
  if (booking.payment_status?.trim().toUpperCase() === "SUCCESS") return false;

  return true;
};

export const canCompleteBooking = (
  booking: Pick<BookingCreateData, "status" | "check_out_date">
): boolean => {
  const status = booking.status?.trim().toUpperCase();

  if (!COMPLETABLE_STATUSES.includes(status)) return false;
  if (!isDateParam(booking.check_out_date)) return false;

  return booking.check_out_date <= getTodayDateParam();
};

export type TargetStatus = "CANCELLED" | "COMPLETED";

export const availableTargetStatuses = (
  booking: Pick<
    BookingCreateData,
    "status" | "check_in_date" | "check_out_date" | "payment_status"
  >
): TargetStatus[] => {
  const targets: TargetStatus[] = [];

  if (canCancelBooking(booking)) targets.push("CANCELLED");
  if (canCompleteBooking(booking)) targets.push("COMPLETED");

  return targets;
};
