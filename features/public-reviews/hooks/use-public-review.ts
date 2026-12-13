import { useQuery } from "@tanstack/react-query";
import {
  getPublicReviews,
  getPublicReviewSummary,
} from "../api/public-review.api";
import { PublicReviewQuery } from "../types/public-review.type";

export const PUBLIC_REVIEW_SUMMARY_QUERY_KEY = "public-review-summary";
export const PUBLIC_REVIEWS_QUERY_KEY = "public-reviews";

// GET /api/hotels/{hotelId}/reviews/summary
export const usePublicReviewSummary = (hotelId: string) => {
  return useQuery({
    queryKey: [PUBLIC_REVIEW_SUMMARY_QUERY_KEY, hotelId],
    queryFn: () => getPublicReviewSummary(hotelId),
    enabled: !!hotelId,
  });
};

// GET /api/hotels/{hotelId}/reviews
export const usePublicReviews = (hotelId: string, query: PublicReviewQuery) => {
  return useQuery({
    queryKey: [PUBLIC_REVIEWS_QUERY_KEY, hotelId, query],
    queryFn: () => getPublicReviews(hotelId, query),
    enabled: !!hotelId,
  });
};
