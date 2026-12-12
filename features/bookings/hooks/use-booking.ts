import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  BookingCreateFormValues,
  BookingQuoteFormValues,
  BookingMyQuery,
} from "../types/booking.type";

import bookingApi from "../api/booking.api";
import { showErrorToast } from "@/utils/show-error-toast";

export const BOOKING_QUERY_KEY = "bookings";
export const BOOKING_MY_QUERY_KEY = "my-bookings";
export const BOOKING_DETAIL_QUERY_KEY = "booking-detail";

export const useBooking = () => {
  const queryClient = useQueryClient();

  // GET /api/bookings/my
  const useBookingMy = (params: BookingMyQuery) => {
    return useQuery({
      queryKey: [BOOKING_MY_QUERY_KEY, params],
      queryFn: () => bookingApi.getMy(params),
    });
  };

  // GET /api/bookings/{id}
  const useBookingDetail = (id: string) => {
    return useQuery({
      queryKey: [BOOKING_DETAIL_QUERY_KEY, id],
      queryFn: () => bookingApi.getById(id),
      enabled: !!id,
    });
  };

  // POST /api/bookings
  const useBookingCreate = () => {
    return useMutation({
      mutationFn: (data: BookingCreateFormValues) => bookingApi.create(data),
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [BOOKING_MY_QUERY_KEY],
        });
      },
      onError: showErrorToast,
    });
  };

  // POST /api/bookings/quote
  const useBookingQuote = () => {
    return useMutation({
      mutationFn: (data: BookingQuoteFormValues) => bookingApi.quote(data),
      onError: showErrorToast,
    });
  };

  // POST /api/bookings/{id}/cancel
  const useBookingCancel = () => {
    return useMutation({
      mutationFn: (id: string) => bookingApi.cancel(id),
      onSuccess: (_, id) => {
        queryClient.invalidateQueries({
          queryKey: [BOOKING_MY_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [BOOKING_DETAIL_QUERY_KEY, id],
        });
      },
      onError: showErrorToast,
    });
  };

  return {
    useBookingMy,
    useBookingDetail,
    useBookingCreate,
    useBookingQuote,
    useBookingCancel,
  };
};
