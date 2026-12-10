import axiosClient from "@/api/axios-client";

import type {
  HotelAdminApproveResponse,
  HotelAdminDetailQuery,
  HotelAdminDetailResponse,
  HotelAdminListResponse,
  HotelAdminQuery,
  HotelAdminRejectFormValues,
  HotelAdminRejectResponse,
  HotelAdminRestoreResponse,
  HotelAdminSuspendResponse,
} from "../types/admin-hotel.type";

const ADMIN_HOTELS_URI = "/api/admin/hotels";

const adminHotelApi = {
  // GET /api/admin/hotels
  getAll: async (params: HotelAdminQuery): Promise<HotelAdminListResponse> => {
    const response = await axiosClient.get<HotelAdminListResponse>(
      ADMIN_HOTELS_URI,
      {
        params,
      }
    );

    return response.data;
  },

  // GET /api/admin/hotels/:id?include=images
  getById: async (
    id: string,
    params: HotelAdminDetailQuery
  ): Promise<HotelAdminDetailResponse> => {
    const response = await axiosClient.get<HotelAdminDetailResponse>(
      `${ADMIN_HOTELS_URI}/${id}`,
      {
        params,
      }
    );

    return response.data;
  },

  // POST /api/admin/hotels/:id/approve
  approve: async (id: string): Promise<HotelAdminApproveResponse> => {
    const response = await axiosClient.post<HotelAdminApproveResponse>(
      `${ADMIN_HOTELS_URI}/${id}/approve`
    );

    return response.data;
  },

  // POST /api/admin/hotels/:id/reject
  reject: async (
    id: string,
    data: HotelAdminRejectFormValues
  ): Promise<HotelAdminRejectResponse> => {
    const response = await axiosClient.post<HotelAdminRejectResponse>(
      `${ADMIN_HOTELS_URI}/${id}/reject`,
      data
    );

    return response.data;
  },

  // POST /api/admin/hotels/:id/suspend
  suspend: async (id: string): Promise<HotelAdminSuspendResponse> => {
    const response = await axiosClient.post<HotelAdminSuspendResponse>(
      `${ADMIN_HOTELS_URI}/${id}/suspend`
    );

    return response.data;
  },

  // POST /api/admin/hotels/:id/restore
  restore: async (id: string): Promise<HotelAdminRestoreResponse> => {
    const response = await axiosClient.post<HotelAdminRestoreResponse>(
      `${ADMIN_HOTELS_URI}/${id}/restore`
    );

    return response.data;
  },
};

export default adminHotelApi;
