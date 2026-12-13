import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { PaymentInitiateFormValues } from "../types/payment.type";

import paymentApi from "../api/payment.api";
import {
  BOOKING_DETAIL_QUERY_KEY,
  BOOKING_MY_QUERY_KEY,
} from "@/features/bookings/hooks/use-booking";
import { showErrorToast } from "@/utils/show-error-toast";

export const PAYMENT_QUERY_KEY = "payments";
export const BOOKING_PAYMENTS_QUERY_KEY = "booking-payments";
export const PAYMENT_DETAIL_QUERY_KEY = "payment-detail";

export const usePayment = () => {
  const queryClient = useQueryClient();

  // POST /api/bookings/{bookingId}/payments
  const usePaymentInitiate = () => {
    return useMutation({
      mutationFn: ({
        bookingId,
        data,
      }: {
        bookingId: string;
        data: PaymentInitiateFormValues;
      }) => paymentApi.initiate(bookingId, data),
      onSuccess: (_, variables) => {
        // Initiating a payment changes both sides of the booking: CASH
        // confirms the booking while its payment stays PENDING, and STRIPE
        // adds a PENDING attempt. Refresh both queries from the backend.
        queryClient.invalidateQueries({
          queryKey: [BOOKING_PAYMENTS_QUERY_KEY, variables.bookingId],
        });
        queryClient.invalidateQueries({
          queryKey: [BOOKING_DETAIL_QUERY_KEY, variables.bookingId],
        });
        queryClient.invalidateQueries({
          queryKey: [BOOKING_MY_QUERY_KEY],
        });
      },
      onError: (error, variables) => {
        // A 409 (a PENDING/SUCCESS payment already exists) or 400 means the
        // local view may be stale; re-sync payment and booking state from
        // the backend before surfacing the error.
        queryClient.invalidateQueries({
          queryKey: [BOOKING_PAYMENTS_QUERY_KEY, variables.bookingId],
        });
        queryClient.invalidateQueries({
          queryKey: [BOOKING_DETAIL_QUERY_KEY, variables.bookingId],
        });
        showErrorToast(error);
      },
    });
  };

  // GET /api/bookings/{bookingId}/payments
  const useBookingPayments = (bookingId: string) => {
    return useQuery({
      queryKey: [BOOKING_PAYMENTS_QUERY_KEY, bookingId],
      queryFn: () => paymentApi.getByBookingId(bookingId),
      enabled: !!bookingId,
    });
  };

  // GET /api/payments/{id}
  const usePaymentDetail = (id: string) => {
    return useQuery({
      queryKey: [PAYMENT_DETAIL_QUERY_KEY, id],
      queryFn: () => paymentApi.getById(id),
      enabled: !!id,
    });
  };

  return {
    usePaymentInitiate,
    useBookingPayments,
    usePaymentDetail,
  };
};
