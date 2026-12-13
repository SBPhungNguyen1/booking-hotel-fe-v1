import axiosClient from "@/api/axios-client";
import {
  PublicReviewListResponse,
  PublicReviewQuery,
  PublicReviewSummaryResponse,
} from "../types/public-review.type";

// GET /api/hotels/{hotelId}/reviews/summary
export const getPublicReviewSummary = async (
  hotelId: string
): Promise<PublicReviewSummaryResponse> => {
  const response = await axiosClient.get<PublicReviewSummaryResponse>(
    `/api/hotels/${hotelId}/reviews/summary`
  );

  return response.data;
};

// GET /api/hotels/{hotelId}/reviews
export const getPublicReviews = async (
  hotelId: string,
  query: PublicReviewQuery
): Promise<PublicReviewListResponse> => {
  const response = await axiosClient.get<PublicReviewListResponse>(
    `/api/hotels/${hotelId}/reviews`,
    { params: query }
  );

  return response.data;
};
