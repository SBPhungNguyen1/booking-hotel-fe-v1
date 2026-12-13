import type { BookingCreateData } from "@/features/bookings/types/booking.type";

import type { PaymentData } from "../types/payment.type";

/**
 * Frontend mirror of the backend payment-initiation rules (see
 * PaymentsService.initiatePayment / createAttempt in the backend):
 *
 * - the booking must be owned (the backend answers 404 otherwise),
 * - booking status must be PENDING (400 bookingNotPayable otherwise),
 * - the booking must not be expired (400 bookingExpired otherwise),
 * - no SUCCESS payment may exist (409 alreadySucceeded otherwise),
 * - no PENDING payment may exist (409 duplicatePending otherwise).
 *
 * FAILED or REFUNDED attempts do not block a new attempt. The backend
 * remains the source of truth; this only prevents known-doomed requests.
 */
export type PaymentBlockReason =
  | "ALREADY_PAID"
  | "PENDING_EXISTS"
  | "BOOKING_NOT_PAYABLE"
  | "BOOKING_EXPIRED"
  | "PAYMENTS_NOT_LOADED";

export interface PaymentEligibility {
  canInitiate: boolean;
  reason: PaymentBlockReason | null;
  successPayment: PaymentData | null;
  pendingPayment: PaymentData | null;
}

const normalize = (value: string | null | undefined) =>
  value?.trim().toUpperCase() ?? "";

export const getPaymentEligibility = (
  booking: Pick<BookingCreateData, "status" | "expires_at">,
  payments: PaymentData[] | undefined
): PaymentEligibility => {
  if (!payments) {
    return {
      canInitiate: false,
      reason: "PAYMENTS_NOT_LOADED",
      successPayment: null,
      pendingPayment: null,
    };
  }

  const successPayment =
    payments.find((payment) => normalize(payment.status) === "SUCCESS") ??
    null;
  const pendingPayment =
    payments.find((payment) => normalize(payment.status) === "PENDING") ??
    null;

  if (successPayment) {
    return {
      canInitiate: false,
      reason: "ALREADY_PAID",
      successPayment,
      pendingPayment,
    };
  }

  if (pendingPayment) {
    return {
      canInitiate: false,
      reason: "PENDING_EXISTS",
      successPayment,
      pendingPayment,
    };
  }

  if (normalize(booking.status) !== "PENDING") {
    return {
      canInitiate: false,
      reason: "BOOKING_NOT_PAYABLE",
      successPayment,
      pendingPayment,
    };
  }

  if (booking.expires_at) {
    const expiresAt = new Date(booking.expires_at).getTime();

    if (!Number.isNaN(expiresAt) && expiresAt <= Date.now()) {
      return {
        canInitiate: false,
        reason: "BOOKING_EXPIRED",
        successPayment,
        pendingPayment,
      };
    }
  }

  return { canInitiate: true, reason: null, successPayment, pendingPayment };
};
