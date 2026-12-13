import axiosClient from "@/api/axios-client";

import type {
  PartnerBookingPaymentsResponse,
  PartnerPaymentConfirmCashResponse,
} from "../types/partner-payment.type";

const partnerPaymentApi = {
  // GET /api/partner/bookings/{bookingId}/payments
  getByBookingId: async (
    bookingId: string
  ): Promise<PartnerBookingPaymentsResponse> => {
    const response = await axiosClient.get<PartnerBookingPaymentsResponse>(
      `/api/partner/bookings/${encodeURIComponent(bookingId)}/payments`
    );
    return response.data;
  },

  // POST /api/partner/bookings/{bookingId}/payments/{paymentId}/confirm-cash
  confirmCash: async (
    bookingId: string,
    paymentId: string
  ): Promise<PartnerPaymentConfirmCashResponse> => {
    const response = await axiosClient.post<PartnerPaymentConfirmCashResponse>(
      `/api/partner/bookings/${encodeURIComponent(
        bookingId
      )}/payments/${encodeURIComponent(paymentId)}/confirm-cash`
    );
    return response.data;
  },
};

export default partnerPaymentApi;
