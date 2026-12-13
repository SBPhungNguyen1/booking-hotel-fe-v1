import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import refundApi from "../api/refund.api";
import type {
  RefundConfirmFormValues,
  RefundQuery,
} from "../types/refund.type";

import { showErrorToast } from "@/utils/show-error-toast";

export const REFUND_QUERY_KEY = "refunds";
export const REFUND_DETAIL_QUERY_KEY = "refund-detail";
export const BOOKING_REFUNDS_QUERY_KEY = "booking-refunds";

export const useRefund = () => {
  const queryClient = useQueryClient();

  // GET /api/refunds
  const useRefundList = (query: RefundQuery) => {
    return useQuery({
      queryKey: [REFUND_QUERY_KEY, query],
      queryFn: () => refundApi.getAll(query),
    });
  };

  // GET /api/refunds/{id}
  const useRefundDetail = (id: string) => {
    return useQuery({
      queryKey: [REFUND_DETAIL_QUERY_KEY, id],
      queryFn: () => refundApi.getById(id),
      enabled: !!id,
    });
  };

  // GET /api/bookings/{bookingId}/refunds
  const useBookingRefunds = (bookingId: string) => {
    return useQuery({
      queryKey: [BOOKING_REFUNDS_QUERY_KEY, bookingId],
      queryFn: () => refundApi.getByBookingId(bookingId),
      enabled: !!bookingId,
    });
  };

  // Invalidate refund list, detail and booking refunds
  const invalidateRefundQueries = () => {
    queryClient.invalidateQueries({
      queryKey: [REFUND_QUERY_KEY],
    });

    queryClient.invalidateQueries({
      queryKey: [REFUND_DETAIL_QUERY_KEY],
    });

    queryClient.invalidateQueries({
      queryKey: [BOOKING_REFUNDS_QUERY_KEY],
    });
  };

  // POST /api/refunds/{id}/confirm
  const useRefundConfirm = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: RefundConfirmFormValues;
      }) => refundApi.confirm(id, data),

      onSuccess: () => {
        invalidateRefundQueries();
      },

      onError: showErrorToast,
    });
  };

  // POST /api/refunds/{id}/retry
  const useRefundRetry = () => {
    return useMutation({
      mutationFn: ({ id }: { id: string }) => refundApi.retry(id),

      onSuccess: () => {
        invalidateRefundQueries();
      },

      onError: showErrorToast,
    });
  };

  // POST /api/refunds/{id}/refresh
  const useRefundRefresh = () => {
    return useMutation({
      mutationFn: ({ id }: { id: string }) => refundApi.refresh(id),

      onSuccess: () => {
        invalidateRefundQueries();
      },

      onError: showErrorToast,
    });
  };

  return {
    useRefundList,
    useRefundDetail,
    useBookingRefunds,
    useRefundConfirm,
    useRefundRetry,
    useRefundRefresh,
  };
};
