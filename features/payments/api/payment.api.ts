import axiosClient from "@/api/axios-client";

import type {
  PaymentInitiateFormValues,
  PaymentInitiateResponse,
  BookingPaymentsResponse,
  PaymentDetailResponse,
} from "../types/payment.type";

const paymentApi = {
  // POST /api/bookings/{bookingId}/payments
  initiate: async (
    bookingId: string,
    data: PaymentInitiateFormValues
  ): Promise<PaymentInitiateResponse> => {
    const response = await axiosClient.post<PaymentInitiateResponse>(
      `/api/bookings/${encodeURIComponent(bookingId)}/payments`,
      data
    );
    return response.data;
  },

  // GET /api/bookings/{bookingId}/payments
  getByBookingId: async (
    bookingId: string
  ): Promise<BookingPaymentsResponse> => {
    const response = await axiosClient.get<BookingPaymentsResponse>(
      `/api/bookings/${encodeURIComponent(bookingId)}/payments`
    );
    return response.data;
  },

  // GET /api/payments/{id}
  getById: async (id: string): Promise<PaymentDetailResponse> => {
    const response = await axiosClient.get<PaymentDetailResponse>(
      `/api/payments/${encodeURIComponent(id)}`
    );
    return response.data;
  },
};

export default paymentApi;
