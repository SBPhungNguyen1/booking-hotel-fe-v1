import axiosClient from "@/api/axios-client";

import type {
  PartnerBookingQuery,
  PartnerBookingListResponse,
  PartnerBookingDetailResponse,
  PartnerBookingDeleteResponse,
} from "../types/partner-booking.type";

const partnerBookingApi = {
  // GET /api/partner/bookings
  getAll: async (
    params: PartnerBookingQuery
  ): Promise<PartnerBookingListResponse> => {
    const response = await axiosClient.get<PartnerBookingListResponse>(
      "/api/partner/bookings",
      { params }
    );
    return response.data;
  },

  // GET /api/partner/bookings/{id}
  getById: async (id: string): Promise<PartnerBookingDetailResponse> => {
    const response = await axiosClient.get<PartnerBookingDetailResponse>(
      `/api/partner/bookings/${encodeURIComponent(id)}`
    );
    return response.data;
  },

  // POST /api/partner/bookings/{id}/cancel
  cancel: async (id: string): Promise<PartnerBookingDeleteResponse> => {
    const response = await axiosClient.post<PartnerBookingDeleteResponse>(
      `/api/partner/bookings/${encodeURIComponent(id)}/cancel`
    );
    return response.data;
  },
};

export default partnerBookingApi;
