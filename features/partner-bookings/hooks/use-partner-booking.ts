import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { PartnerBookingQuery } from "../types/partner-booking.type";

import partnerBookingApi from "../api/partner-booking.api";
import { showErrorToast } from "@/utils/show-error-toast";

export const PARTNER_BOOKING_QUERY_KEY = "partner-bookings";
export const PARTNER_BOOKING_DETAIL_QUERY_KEY = "partner-booking-detail";

export const usePartnerBooking = () => {
  const queryClient = useQueryClient();

  // GET /api/partner/bookings
  const usePartnerBookingList = (params: PartnerBookingQuery) => {
    return useQuery({
      queryKey: [PARTNER_BOOKING_QUERY_KEY, params],
      queryFn: () => partnerBookingApi.getAll(params),
    });
  };

  // GET /api/partner/bookings/{id}
  const usePartnerBookingDetail = (id: string) => {
    return useQuery({
      queryKey: [PARTNER_BOOKING_DETAIL_QUERY_KEY, id],
      queryFn: () => partnerBookingApi.getById(id),
      enabled: !!id,
    });
  };

  // POST /api/partner/bookings/{id}/cancel
  const usePartnerBookingCancel = () => {
    return useMutation({
      mutationFn: (id: string) => partnerBookingApi.cancel(id),
      onSuccess: (_, id) => {
        queryClient.invalidateQueries({
          queryKey: [PARTNER_BOOKING_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [PARTNER_BOOKING_DETAIL_QUERY_KEY, id],
        });
      },
      onError: showErrorToast,
    });
  };

  return {
    usePartnerBookingList,
    usePartnerBookingDetail,
    usePartnerBookingCancel,
  };
};
