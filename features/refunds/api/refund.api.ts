import axiosClient from "@/api/axios-client";

import type {
  BookingRefundsResponse,
  RefundConfirmFormValues,
  RefundConfirmResponse,
  RefundDetailResponse,
  RefundListResponse,
  RefundQuery,
  RefundRefreshResponse,
  RefundRetryResponse,
} from "../types/refund.type";

const refundApi = {
  // GET /api/refunds (ADMIN)
  getAll: async (query: RefundQuery): Promise<RefundListResponse> => {
    const response = await axiosClient.get<RefundListResponse>("/api/refunds", {
      params: query,
    });

    return response.data;
  },

  // GET /api/refunds/{id}
  getById: async (id: string): Promise<RefundDetailResponse> => {
    const response = await axiosClient.get<RefundDetailResponse>(
      `/api/refunds/${encodeURIComponent(id)}`
    );

    return response.data;
  },

  // GET /api/bookings/{bookingId}/refunds
  getByBookingId: async (
    bookingId: string
  ): Promise<BookingRefundsResponse> => {
    const response = await axiosClient.get<BookingRefundsResponse>(
      `/api/bookings/${encodeURIComponent(bookingId)}/refunds`
    );

    return response.data;
  },

  // POST /api/refunds/{id}/confirm
  confirm: async (
    id: string,
    data: RefundConfirmFormValues
  ): Promise<RefundConfirmResponse> => {
    const response = await axiosClient.post<RefundConfirmResponse>(
      `/api/refunds/${encodeURIComponent(id)}/confirm`,
      data
    );

    return response.data;
  },

  // POST /api/refunds/{id}/retry
  retry: async (id: string): Promise<RefundRetryResponse> => {
    const response = await axiosClient.post<RefundRetryResponse>(
      `/api/refunds/${encodeURIComponent(id)}/retry`
    );

    return response.data;
  },

  // POST /api/refunds/{id}/refresh
  refresh: async (id: string): Promise<RefundRefreshResponse> => {
    const response = await axiosClient.post<RefundRefreshResponse>(
      `/api/refunds/${encodeURIComponent(id)}/refresh`
    );

    return response.data;
  },
};

export default refundApi;
