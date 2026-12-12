import axiosClient from "@/api/axios-client";

import type {
  BookingItemsResponse,
  BookingItemDetailResponse,
  BookingItemNightsResponse,
} from "../types/booking-item.type";

const bookingItemApi = {
  // GET /api/bookings/{bookingId}/items
  getAll: async (bookingId: string): Promise<BookingItemsResponse> => {
    const response = await axiosClient.get<BookingItemsResponse>(
      `/api/bookings/${encodeURIComponent(bookingId)}/items`
    );
    return response.data;
  },

  // GET /api/bookings/{bookingId}/items/{itemId}
  getById: async (
    bookingId: string,
    itemId: string
  ): Promise<BookingItemDetailResponse> => {
    const response = await axiosClient.get<BookingItemDetailResponse>(
      `/api/bookings/${encodeURIComponent(
        bookingId
      )}/items/${encodeURIComponent(itemId)}`
    );
    return response.data;
  },

  // GET /api/bookings/{bookingId}/items/{itemId}/nights
  getNights: async (
    bookingId: string,
    itemId: string
  ): Promise<BookingItemNightsResponse> => {
    const response = await axiosClient.get<BookingItemNightsResponse>(
      `/api/bookings/${encodeURIComponent(
        bookingId
      )}/items/${encodeURIComponent(itemId)}/nights`
    );
    return response.data;
  },
};

export default bookingItemApi;
