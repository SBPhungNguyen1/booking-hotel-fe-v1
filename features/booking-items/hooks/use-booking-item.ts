import { useQuery } from "@tanstack/react-query";

import bookingItemApi from "../api/booking-item.api";

export const BOOKING_ITEM_QUERY_KEY = "booking-items";
export const BOOKING_ITEM_DETAIL_QUERY_KEY = "booking-item-detail";
export const BOOKING_ITEM_NIGHTS_QUERY_KEY = "booking-item-nights";

export const useBookingItem = () => {
  // GET /api/bookings/{bookingId}/items
  const useBookingItems = (bookingId: string) => {
    return useQuery({
      queryKey: [BOOKING_ITEM_QUERY_KEY, bookingId],
      queryFn: () => bookingItemApi.getAll(bookingId),
      enabled: !!bookingId,
    });
  };

  // GET /api/bookings/{bookingId}/items/{itemId}
  const useBookingItemDetail = (bookingId: string, itemId: string) => {
    return useQuery({
      queryKey: [BOOKING_ITEM_DETAIL_QUERY_KEY, bookingId, itemId],
      queryFn: () => bookingItemApi.getById(bookingId, itemId),
      enabled: !!bookingId && !!itemId,
    });
  };

  // GET /api/bookings/{bookingId}/items/{itemId}/nights
  const useBookingItemNights = (bookingId: string, itemId: string) => {
    return useQuery({
      queryKey: [BOOKING_ITEM_NIGHTS_QUERY_KEY, bookingId, itemId],
      queryFn: () => bookingItemApi.getNights(bookingId, itemId),
      enabled: !!bookingId && !!itemId,
    });
  };

  return {
    useBookingItems,
    useBookingItemDetail,
    useBookingItemNights,
  };
};
