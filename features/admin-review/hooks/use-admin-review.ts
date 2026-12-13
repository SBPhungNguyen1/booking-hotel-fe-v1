import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { showErrorToast } from "@/utils/show-error-toast";
import adminReviewApi from "../api/admin-review.api";
import { AdminReviewQuery } from "../types/admin-review.type";

export const ADMIN_REVIEWS_QUERY_KEY = "admin-reviews";
export const ADMIN_REVIEW_DETAIL_QUERY_KEY = "admin-review-detail";

export const useAdminReview = () => {
  const queryClient = useQueryClient();

  // GET /api/admin/reviews
  const useAdminReviewList = (query?: AdminReviewQuery) =>
    useQuery({
      queryKey: [ADMIN_REVIEWS_QUERY_KEY, query],
      queryFn: () => adminReviewApi.getAll(query),
    });

  // GET /api/admin/reviews/{id}
  const useAdminReviewDetail = (id: string) =>
    useQuery({
      queryKey: [ADMIN_REVIEW_DETAIL_QUERY_KEY, id],
      queryFn: () => adminReviewApi.getById(id),
      enabled: !!id,
    });

  // DELETE /api/admin/reviews/{id}
  const useAdminReviewDelete = () =>
    useMutation({
      mutationFn: (id: string) => adminReviewApi.delete(id),
      onSuccess: (_, id) => {
        queryClient.invalidateQueries({
          queryKey: [ADMIN_REVIEWS_QUERY_KEY],
        });

        queryClient.removeQueries({
          queryKey: [ADMIN_REVIEW_DETAIL_QUERY_KEY, id],
        });
      },
      onError: showErrorToast,
    });

  return {
    useAdminReviewList,
    useAdminReviewDetail,
    useAdminReviewDelete,
  };
};
