import axiosClient from "@/api/axios-client";

import type {
  AdminBookingQuery,
  AdminBookingListResponse,
  AdminBookingDetailResponse,
  AdminBookingUpdateStatusFormValues,
  AdminBookingStatusResponse,
} from "../types/admin-booking.type";

const adminBookingApi = {
  // GET /api/admin/bookings
  getAll: async (
    params: AdminBookingQuery
  ): Promise<AdminBookingListResponse> => {
    const response = await axiosClient.get<AdminBookingListResponse>(
      "/api/admin/bookings",
      { params }
    );
    return response.data;
  },

  // GET /api/admin/bookings/{id}
  getById: async (id: string): Promise<AdminBookingDetailResponse> => {
    const response = await axiosClient.get<AdminBookingDetailResponse>(
      `/api/admin/bookings/${encodeURIComponent(id)}`
    );
    return response.data;
  },

  // PATCH /api/admin/bookings/{id}/status
  updateStatus: async (
    id: string,
    data: AdminBookingUpdateStatusFormValues
  ): Promise<AdminBookingStatusResponse> => {
    const response = await axiosClient.patch<AdminBookingStatusResponse>(
      `/api/admin/bookings/${encodeURIComponent(id)}/status`,
      data
    );
    return response.data;
  },
};

export default adminBookingApi;
