import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import partnerPaymentApi from "../api/partner-payment.api";
import { showErrorToast } from "@/utils/show-error-toast";

export const PARTNER_BOOKING_PAYMENTS_QUERY_KEY = "partner-booking-payments";
export const PARTNER_PAYMENT_QUERY_KEY = "partner-payment";

export const usePartnerPayment = () => {
  const queryClient = useQueryClient();

  // GET /api/partner/bookings/{bookingId}/payments
  const usePartnerBookingPayments = (bookingId: string) => {
    return useQuery({
      queryKey: [PARTNER_BOOKING_PAYMENTS_QUERY_KEY, bookingId],
      queryFn: () => partnerPaymentApi.getByBookingId(bookingId),
      enabled: !!bookingId,
    });
  };

  // POST /api/partner/bookings/{bookingId}/payments/{paymentId}/confirm-cash
  const usePartnerPaymentConfirmCash = () => {
    return useMutation({
      mutationFn: ({
        bookingId,
        paymentId,
      }: {
        bookingId: string;
        paymentId: string;
      }) => partnerPaymentApi.confirmCash(bookingId, paymentId),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [PARTNER_BOOKING_PAYMENTS_QUERY_KEY, variables.bookingId],
        });

        // Refresh partner booking list and detail because payment status may affect booking data.
        queryClient.invalidateQueries({
          queryKey: ["partner-bookings"],
        });

        queryClient.invalidateQueries({
          queryKey: ["partner-booking-detail", variables.bookingId],
        });
      },
      onError: showErrorToast,
    });
  };

  return {
    usePartnerBookingPayments,
    usePartnerPaymentConfirmCash,
  };
};
