import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import adminPaymentApi from "../api/admin-payment.api";
import { showErrorToast } from "@/utils/show-error-toast";

export const ADMIN_BOOKING_PAYMENTS_QUERY_KEY = "admin-booking-payments";

export const useAdminPayment = () => {
  const queryClient = useQueryClient();

  // GET /api/admin/bookings/{bookingId}/payments
  const useAdminBookingPayments = (bookingId: string) => {
    return useQuery({
      queryKey: [ADMIN_BOOKING_PAYMENTS_QUERY_KEY, bookingId],
      queryFn: () => adminPaymentApi.getByBookingId(bookingId),
      enabled: !!bookingId,
    });
  };

  // POST /api/admin/bookings/{bookingId}/payments/{paymentId}/confirm-cash
  const useAdminPaymentConfirmCash = () => {
    return useMutation({
      mutationFn: ({
        bookingId,
        paymentId,
      }: {
        bookingId: string;
        paymentId: string;
      }) => adminPaymentApi.confirmCash(bookingId, paymentId),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ADMIN_BOOKING_PAYMENTS_QUERY_KEY, variables.bookingId],
        });

        queryClient.invalidateQueries({
          queryKey: ["admin-bookings"],
        });

        queryClient.invalidateQueries({
          queryKey: ["admin-booking-detail", variables.bookingId],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    useAdminBookingPayments,
    useAdminPaymentConfirmCash,
  };
};
