import type { QueryClient } from "@tanstack/react-query";

import {
  PUBLIC_REVIEWS_QUERY_KEY,
  PUBLIC_REVIEW_SUMMARY_QUERY_KEY,
} from "../hooks/use-public-review";

/**
 * Public review caches are keyed by hotel ID. When a review is created,
 * edited, deleted, or replied to, only the affected hotel's list and summary
 * need to be refreshed. Passing no hotel ID invalidates every public review
 * query (used only when the hotel is genuinely unknown).
 */
export const invalidatePublicReviewQueries = (
  queryClient: QueryClient,
  hotelId?: string | null
) => {
  if (hotelId) {
    void queryClient.invalidateQueries({
      queryKey: [PUBLIC_REVIEW_SUMMARY_QUERY_KEY, hotelId],
    });
    void queryClient.invalidateQueries({
      queryKey: [PUBLIC_REVIEWS_QUERY_KEY, hotelId],
    });
    return;
  }

  void queryClient.invalidateQueries({
    queryKey: [PUBLIC_REVIEW_SUMMARY_QUERY_KEY],
  });
  void queryClient.invalidateQueries({
    queryKey: [PUBLIC_REVIEWS_QUERY_KEY],
  });
};
