"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { useBooking } from "@/features/bookings/hooks/use-booking";

import type { PaymentData } from "../types/payment.type";
import { usePayment } from "./use-payment";
import {
  isUuid,
  readPaymentResultContext,
} from "../utils/payment-result-context";

/**
 * Resolves the payment a Stripe result page (success or cancel) refers to,
 * then loads its booking. The redirect itself is never treated as proof of
 * payment: every value comes back from GET /api/payments/{id} or
 * GET /api/bookings/{bookingId}/payments.
 *
 * Resolution order:
 * 1. `payment_id` / `booking_id` query params when present and valid UUIDs
 *    (the current backend does not send them, but they are honored if the
 *    configured URLs ever include them),
 * 2. the ids stored in sessionStorage before redirecting to Stripe,
 * 3. for a booking with a Stripe `session_id`, the payment whose
 *    provider_reference matches that session.
 */
export function usePaymentResult() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";

  const [stored] = useState(() => readPaymentResultContext());

  const paymentIdParam = searchParams.get("payment_id");
  const bookingIdParam = searchParams.get("booking_id");

  const paymentId = isUuid(paymentIdParam)
    ? paymentIdParam.trim()
    : (stored?.paymentId ?? "");
  const bookingIdHint = isUuid(bookingIdParam)
    ? bookingIdParam.trim()
    : (stored?.bookingId ?? "");

  const { usePaymentDetail, useBookingPayments } = usePayment();
  const detailQuery = usePaymentDetail(paymentId);
  const listQuery = useBookingPayments(paymentId ? "" : bookingIdHint);

  const paymentFromList = useMemo<PaymentData | undefined>(() => {
    const list = listQuery.data?.data;
    if (!list?.length) return undefined;

    if (sessionId) {
      return list.find(
        (payment) => payment.provider_reference?.trim() === sessionId
      );
    }

    return list[0];
  }, [listQuery.data, sessionId]);

  const payment = detailQuery.data?.data ?? paymentFromList;
  const bookingId = payment?.booking_id ?? bookingIdHint;

  const { useBookingDetail } = useBooking();
  const bookingQuery = useBookingDetail(bookingId);
  const booking = bookingQuery.data?.data;

  const hasContext = Boolean(paymentId || bookingIdHint);
  const isLoadingPayment =
    !payment && (detailQuery.isLoading || listQuery.isLoading);
  const isPaymentError =
    !payment && (detailQuery.isError || listQuery.isError);

  const refetchPayment = async () => {
    if (paymentId) {
      await detailQuery.refetch();
    } else if (bookingIdHint) {
      await listQuery.refetch();
    }
  };

  const refetchAll = async () => {
    await refetchPayment();
    if (bookingId) {
      await bookingQuery.refetch();
    }
  };

  return {
    sessionId,
    payment,
    booking,
    bookingId,
    hasContext,
    isLoadingPayment,
    isPaymentError,
    isBookingLoading: bookingQuery.isLoading,
    refetchPayment,
    refetchAll,
  };
}
