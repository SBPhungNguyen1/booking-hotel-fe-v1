import axiosClient from "@/api/axios-client";
import {
  AdminReviewQuery,
  AdminReviewListResponse,
  AdminReviewDetailResponse,
  AdminReviewDeleteResponse,
} from "../types/admin-review.type";

const adminReviewApi = {
  // GET /api/admin/reviews
  getAll: async (
    query?: AdminReviewQuery
  ): Promise<AdminReviewListResponse> => {
    const response = await axiosClient.get<AdminReviewListResponse>(
      "/api/admin/reviews",
      { params: query }
    );
    return response.data;
  },

  // GET /api/admin/reviews/{id}
  getById: async (id: string): Promise<AdminReviewDetailResponse> => {
    const response = await axiosClient.get<AdminReviewDetailResponse>(
      `/api/admin/reviews/${encodeURIComponent(id)}`
    );
    return response.data;
  },

  // DELETE /api/admin/reviews/{id}
  delete: async (id: string): Promise<AdminReviewDeleteResponse> => {
    const response = await axiosClient.delete<AdminReviewDeleteResponse>(
      `/api/admin/reviews/${encodeURIComponent(id)}`
    );
    return response.data;
  },
};

export default adminReviewApi;
