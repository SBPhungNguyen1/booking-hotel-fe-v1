import type { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/errors";
import {
  ADMIN_BOOKING_DETAIL_QUERY_KEY,
  ADMIN_BOOKING_QUERY_KEY,
} from "@/features/admin-bookings/hooks/use-admin-booking";
import { ADMIN_BOOKING_PAYMENTS_QUERY_KEY } from "@/features/admin-payment/hooks/use-admin-payment";
import {
  BOOKING_REFUNDS_QUERY_KEY,
  REFUND_DETAIL_QUERY_KEY,
  REFUND_QUERY_KEY,
} from "../hooks/use-refund";

/**
 * A refund action can affect the linked booking and payment, so their
 * cached views are refreshed alongside the refund queries. The refund
 * hooks already invalidate the refund list/detail/booking-refunds queries;
 * this only adds the related booking-side keys.
 */
export const invalidateRelatedBookingPaymentQueries = (
  queryClient: QueryClient,
  bookingId: string | null | undefined
) => {
  if (!bookingId) return;

  queryClient.invalidateQueries({
    queryKey: [ADMIN_BOOKING_DETAIL_QUERY_KEY, bookingId],
  });
  queryClient.invalidateQueries({
    queryKey: [ADMIN_BOOKING_PAYMENTS_QUERY_KEY, bookingId],
  });
  queryClient.invalidateQueries({
    queryKey: [ADMIN_BOOKING_QUERY_KEY],
  });
};

/**
 * Re-syncs refund state from the backend after a 409 conflict so the UI
 * always shows the latest backend status instead of a stale local view.
 */
export const refetchRefundQueriesAfterConflict = (
  queryClient: QueryClient,
  refundId: string
) => {
  queryClient.invalidateQueries({
    queryKey: [REFUND_QUERY_KEY],
  });
  queryClient.invalidateQueries({
    queryKey: [REFUND_DETAIL_QUERY_KEY, refundId],
  });
  queryClient.invalidateQueries({
    queryKey: [BOOKING_REFUNDS_QUERY_KEY],
  });
};

export const isApiConflict = (error: unknown): boolean =>
  error instanceof ApiError && error.statusCode === 409;
