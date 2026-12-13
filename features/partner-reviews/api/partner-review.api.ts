import axiosClient from "@/api/axios-client";
import {
  PartnerHotelReviewQuery,
  PartnerHotelReviewListResponse,
  PartnerReviewDetailResponse,
  PartnerReviewReplyFormValues,
  PartnerReviewReplyResponse,
} from "../types/partner-review.type";

const partnerReviewApi = {
  // GET /api/partner/hotels/{hotelId}/reviews
  getByHotelId: async (
    hotelId: string,
    query?: PartnerHotelReviewQuery
  ): Promise<PartnerHotelReviewListResponse> => {
    const response = await axiosClient.get<PartnerHotelReviewListResponse>(
      `/api/partner/hotels/${encodeURIComponent(hotelId)}/reviews`,
      { params: query }
    );
    return response.data;
  },

  // GET /api/partner/reviews/{id}
  getById: async (id: string): Promise<PartnerReviewDetailResponse> => {
    const response = await axiosClient.get<PartnerReviewDetailResponse>(
      `/api/partner/reviews/${encodeURIComponent(id)}`
    );
    return response.data;
  },

  // PATCH /api/partner/reviews/{id}/reply
  reply: async (
    id: string,
    data: PartnerReviewReplyFormValues
  ): Promise<PartnerReviewReplyResponse> => {
    const response = await axiosClient.patch<PartnerReviewReplyResponse>(
      `/api/partner/reviews/${encodeURIComponent(id)}/reply`,
      data
    );
    return response.data;
  },
};

export default partnerReviewApi;
