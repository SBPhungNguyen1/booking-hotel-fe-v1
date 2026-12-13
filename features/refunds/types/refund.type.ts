import { z } from "zod";
import { TableResponse } from "@/types/table-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { DataResponse } from "@/types/data-response.type";
// this is for ADMIN only

// refund status
export type RefundStatus = "PENDING" | "PROCESSING" | "SUCCEEDED" | "FAILED";

// refund data
export interface RefundData {
  id: string;
  payment_id: string;
  booking_id: string;
  amount: string;
  currency: string;
  status: RefundStatus;
  reason: string;
  provider_refund_id: string | null;
  failure_reason: string | null;
  requested_at: string;
  processed_at: string | null;
  failed_at: string | null;
  processed_by_id: string | null;
  created_at: string;
  updated_at: string;
}

// GET /api/refunds
export interface RefundQuery extends QueryRequest {
  status?: RefundStatus;
  payment_id?: string;
  booking_id?: string;
}

export type RefundListResponse = TableResponse<RefundData>;

// GET /api/bookings/{bookingId}/refunds
export type BookingRefundsResponse = DataResponse<RefundData[]>;

// GET /api/refunds/{id}
export type RefundDetailResponse = DataResponse<RefundData>;

// POST /api/refunds/{id}/confirm
// req
export const RefundConfirmSchema = z.object({
  manual_reference: z.string().min(1),
});

export type RefundConfirmFormValues = z.infer<typeof RefundConfirmSchema>;

// res
export type RefundConfirmResponse = DataResponse<RefundData>;

// POST /api/refunds/{id}/retry
// Only pending or definitively failed refunds can be retried. A refund whose outcome is still unknown is never sent twice
export type RefundRetryResponse = DataResponse<RefundData>;

// POST /api/refunds/{id}/refresh
// Reconcile an online refund with its provider
export type RefundRefreshResponse = DataResponse<RefundData>;
