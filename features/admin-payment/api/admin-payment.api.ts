import axiosClient from "@/api/axios-client";

import {
  AdminBookingPaymentsResponse,
  AdminPaymentConfirmCashResponse,
} from "../types/admin-payment.type";

const adminPaymentApi = {
  // GET /api/admin/bookings/{bookingId}/payments
  getByBookingId: async (
    bookingId: string
  ): Promise<AdminBookingPaymentsResponse> => {
    const response = await axiosClient.get<AdminBookingPaymentsResponse>(
      `/api/admin/bookings/${encodeURIComponent(bookingId)}/payments`
    );

    return response.data;
  },

  // POST /api/admin/bookings/{bookingId}/payments/{paymentId}/confirm-cash
  confirmCash: async (
    bookingId: string,
    paymentId: string
  ): Promise<AdminPaymentConfirmCashResponse> => {
    const response = await axiosClient.post<AdminPaymentConfirmCashResponse>(
      `/api/admin/bookings/${encodeURIComponent(
        bookingId
      )}/payments/${encodeURIComponent(paymentId)}/confirm-cash`
    );

    return response.data;
  },
};

export default adminPaymentApi;
