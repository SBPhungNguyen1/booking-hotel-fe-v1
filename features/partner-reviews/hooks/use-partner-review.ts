import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { showErrorToast } from "@/utils/show-error-toast";
import partnerReviewApi from "../api/partner-review.api";
import { PartnerHotelReviewQuery } from "../types/partner-review.type";

export const PARTNER_HOTEL_REVIEWS_QUERY_KEY = "partner-hotel-reviews";
export const PARTNER_REVIEW_DETAIL_QUERY_KEY = "partner-review-detail";

export const usePartnerReview = () => {
  const queryClient = useQueryClient();

  // GET /api/partner/hotels/{hotelId}/reviews
  const usePartnerHotelReviews = (
    hotelId: string,
    query?: PartnerHotelReviewQuery
  ) =>
    useQuery({
      queryKey: [PARTNER_HOTEL_REVIEWS_QUERY_KEY, hotelId, query],
      queryFn: () => partnerReviewApi.getByHotelId(hotelId, query),
      enabled: !!hotelId,
    });

  // GET /api/partner/reviews/{id}
  const usePartnerReviewDetail = (id: string) =>
    useQuery({
      queryKey: [PARTNER_REVIEW_DETAIL_QUERY_KEY, id],
      queryFn: () => partnerReviewApi.getById(id),
      enabled: !!id,
    });

  // PATCH /api/partner/reviews/{id}/reply
  const usePartnerReviewReply = () =>
    useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: { partner_reply: string };
      }) => partnerReviewApi.reply(id, data),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [PARTNER_HOTEL_REVIEWS_QUERY_KEY],
        });
        queryClient.invalidateQueries({
          queryKey: [PARTNER_REVIEW_DETAIL_QUERY_KEY, variables.id],
        });
      },
      onError: showErrorToast,
    });

  return {
    usePartnerHotelReviews,
    usePartnerReviewDetail,
    usePartnerReviewReply,
  };
};
