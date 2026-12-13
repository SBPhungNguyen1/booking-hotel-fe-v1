import axiosClient from "@/api/axios-client";
import {
  MyReviewQuery,
  MyReviewListResponse,
  ReviewDetailResponse,
  ReviewCreateFormValues,
  ReviewCreateResponse,
  ReviewUpdateFormValues,
  ReviewUpdateResponse,
  ReviewDeleteResponse,
} from "../types/review.type";

// GET /api/reviews/my
export const getMyReviews = async (
  query: MyReviewQuery
): Promise<MyReviewListResponse> => {
  const response = await axiosClient.get<MyReviewListResponse>(
    "/api/reviews/my",
    { params: query }
  );

  return response.data;
};

// GET /api/reviews/{id}
export const getReviewDetail = async (
  id: string
): Promise<ReviewDetailResponse> => {
  const response = await axiosClient.get<ReviewDetailResponse>(
    `/api/reviews/${id}`
  );

  return response.data;
};

// POST /api/reviews
export const createReview = async (
  data: ReviewCreateFormValues
): Promise<ReviewCreateResponse> => {
  const response = await axiosClient.post<ReviewCreateResponse>(
    "/api/reviews",
    data
  );

  return response.data;
};

// PATCH /api/reviews/{id}
export const updateReview = async (
  id: string,
  data: ReviewUpdateFormValues
): Promise<ReviewUpdateResponse> => {
  const response = await axiosClient.patch<ReviewUpdateResponse>(
    `/api/reviews/${id}`,
    data
  );

  return response.data;
};

// DELETE /api/reviews/{id}
export const deleteReview = async (
  id: string
): Promise<ReviewDeleteResponse> => {
  const response = await axiosClient.delete<ReviewDeleteResponse>(
    `/api/reviews/${id}`
  );

  return response.data;
};
