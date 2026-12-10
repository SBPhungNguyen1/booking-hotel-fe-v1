import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import adminHotelApi from "../api/admin-hotel.api";
import type {
  HotelAdminQuery,
  HotelAdminRejectFormValues,
} from "../types/admin-hotel.type";
import { showErrorToast } from "@/utils/show-error-toast";

export const ADMIN_HOTEL_QUERY_KEY = "admin-hotels";

const invalidateAdminHotelQueries = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({
    queryKey: [ADMIN_HOTEL_QUERY_KEY],
  });
};

// GET /api/admin/hotels
export const useAdminHotels = (params: HotelAdminQuery) => {
  return useQuery({
    queryKey: [ADMIN_HOTEL_QUERY_KEY, "list", params],
    queryFn: () => adminHotelApi.getAll(params),
  });
};

// GET /api/admin/hotels/:id?include=images
export const useAdminHotelDetail = (id: string) => {
  return useQuery({
    queryKey: [ADMIN_HOTEL_QUERY_KEY, "detail", id],
    queryFn: () => adminHotelApi.getById(id, { include: "images" }),
    enabled: !!id,
  });
};

// POST /api/admin/hotels/:id/approve
export const useApproveAdminHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminHotelApi.approve(id),

    onSuccess: () => {
      invalidateAdminHotelQueries(queryClient);
    },

    onError: showErrorToast,
  });
};

// POST /api/admin/hotels/:id/reject
export const useRejectAdminHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: HotelAdminRejectFormValues;
    }) => adminHotelApi.reject(id, data),

    onSuccess: () => {
      invalidateAdminHotelQueries(queryClient);
    },

    onError: showErrorToast,
  });
};

// POST /api/admin/hotels/:id/suspend
export const useSuspendAdminHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminHotelApi.suspend(id),

    onSuccess: () => {
      invalidateAdminHotelQueries(queryClient);
    },

    onError: showErrorToast,
  });
};

// POST /api/admin/hotels/:id/restore
export const useRestoreAdminHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminHotelApi.restore(id),

    onSuccess: () => {
      invalidateAdminHotelQueries(queryClient);
    },

    onError: showErrorToast,
  });
};
