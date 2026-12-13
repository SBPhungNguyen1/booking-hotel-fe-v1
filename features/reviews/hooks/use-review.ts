import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createReview,
  deleteReview,
  getMyReviews,
  getReviewDetail,
  updateReview,
} from "../api/review.api";

import {
  MyReviewQuery,
  ReviewCreateFormValues,
  ReviewUpdateFormValues,
} from "../types/review.type";

export const MY_REVIEWS_QUERY_KEY = "my-reviews";
export const REVIEW_DETAIL_QUERY_KEY = "review-detail";

// GET /api/reviews/my
export const useMyReviews = (query: MyReviewQuery) => {
  return useQuery({
    queryKey: [MY_REVIEWS_QUERY_KEY, query],
    queryFn: () => getMyReviews(query),
  });
};

// GET /api/reviews/{id}
export const useReviewDetail = (id: string) => {
  return useQuery({
    queryKey: [REVIEW_DETAIL_QUERY_KEY, id],
    queryFn: () => getReviewDetail(id),
    enabled: !!id,
  });
};

// POST /api/reviews
export const useCreateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ReviewCreateFormValues) => createReview(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [MY_REVIEWS_QUERY_KEY],
      });
    },
  });
};

// PATCH /api/reviews/{id}
export const useUpdateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ReviewUpdateFormValues }) =>
      updateReview(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [MY_REVIEWS_QUERY_KEY],
      });

      queryClient.invalidateQueries({
        queryKey: [REVIEW_DETAIL_QUERY_KEY, variables.id],
      });
    },
  });
};

// DELETE /api/reviews/{id}
export const useDeleteReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteReview(id),

    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: [MY_REVIEWS_QUERY_KEY],
      });

      queryClient.invalidateQueries({
        queryKey: [REVIEW_DETAIL_QUERY_KEY, id],
      });
    },
  });
};
