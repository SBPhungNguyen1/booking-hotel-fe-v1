import axiosClient from "@/api/axios-client";

import type {
  BookingCreateFormValues,
  BookingCreateResponse,
  BookingQuoteFormValues,
  BookingQuoteResponse,
  BookingMyQuery,
  BookingMyResponse,
  BookingDetailResponse,
  BookingCancelResponse,
} from "../types/booking.type";

const bookingApi = {
  // POST /api/bookings
  create: async (
    data: BookingCreateFormValues
  ): Promise<BookingCreateResponse> => {
    const response = await axiosClient.post<BookingCreateResponse>(
      "/api/bookings",
      data
    );

    return response.data;
  },

  // POST /api/bookings/quote
  quote: async (
    data: BookingQuoteFormValues
  ): Promise<BookingQuoteResponse> => {
    const response = await axiosClient.post<BookingQuoteResponse>(
      "/api/bookings/quote",
      data
    );

    return response.data;
  },

  // GET /api/bookings/my
  getMy: async (params: BookingMyQuery): Promise<BookingMyResponse> => {
    const response = await axiosClient.get<BookingMyResponse>(
      "/api/bookings/my",
      { params }
    );

    return response.data;
  },

  // GET /api/bookings/{id}
  getById: async (id: string): Promise<BookingDetailResponse> => {
    const response = await axiosClient.get<BookingDetailResponse>(
      `/api/bookings/${encodeURIComponent(id)}`
    );

    return response.data;
  },

  // POST /api/bookings/{id}/cancel
  cancel: async (id: string): Promise<BookingCancelResponse> => {
    const response = await axiosClient.post<BookingCancelResponse>(
      `/api/bookings/${encodeURIComponent(id)}/cancel`
    );

    return response.data;
  },
};

export default bookingApi;
