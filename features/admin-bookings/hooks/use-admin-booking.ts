import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  AdminBookingQuery,
  AdminBookingUpdateStatusFormValues,
} from "../types/admin-booking.type";

import adminBookingApi from "../api/admin-booking.api";
import { showErrorToast } from "@/utils/show-error-toast";

export const ADMIN_BOOKING_QUERY_KEY = "admin-bookings";
export const ADMIN_BOOKING_DETAIL_QUERY_KEY = "admin-booking-detail";

export const useAdminBooking = () => {
  const queryClient = useQueryClient();

  // GET /api/admin/bookings
  const useAdminBookingList = (params: AdminBookingQuery) => {
    return useQuery({
      queryKey: [ADMIN_BOOKING_QUERY_KEY, params],
      queryFn: () => adminBookingApi.getAll(params),
    });
  };

  // GET /api/admin/bookings/{id}
  const useAdminBookingDetail = (id: string) => {
    return useQuery({
      queryKey: [ADMIN_BOOKING_DETAIL_QUERY_KEY, id],
      queryFn: () => adminBookingApi.getById(id),
      enabled: !!id,
    });
  };

  // PATCH /api/admin/bookings/{id}/status
  const useAdminBookingUpdateStatus = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: AdminBookingUpdateStatusFormValues;
      }) => adminBookingApi.updateStatus(id, data),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ADMIN_BOOKING_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [ADMIN_BOOKING_DETAIL_QUERY_KEY, variables.id],
        });
      },
      onError: showErrorToast,
    });
  };

  return {
    useAdminBookingList,
    useAdminBookingDetail,
    useAdminBookingUpdateStatus,
  };
};
