import { BookingCreateData } from "@/features/bookings/types/booking.type";
import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";
// ADMIN only

// GET /api/admin/bookings
// req
export class AdminBookingQuery extends QueryRequest {
  status?: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "EXPIRED";
  booking_code?: string;
  payment_status?: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  check_in_from?: string; // YYYY-MM-DD
  check_in_to?: string; // YYYY-MM-DD
  customer_id?: string;
  hotel_id?: string;
  partner_id?: string;
  check_out_from?: string; // YYYY-MM-DD
  check_out_to?: string; // YYYY-MM-DD
  created_from?: string; // YYYY-MM-DD
  created_to?: string; // YYYY-MM-DD
}

// res
export type AdminBookingListResponse = TableResponse<BookingCreateData>;

//  GET /api/admin/bookings/{id}
// res
export type AdminBookingDetailResponse = DataResponse<BookingCreateData>;

// PATCH /api/admin/bookings/{id}/status
// Only CANCELLED and COMPLETED are accepted, with a required reason. A booking with a successful payment cannot be cancelled because refunds are out of scope. Every change is recorded in status history.

// req
export const AdminBookingUpdateStatusSchema = z.object({
  status: z.enum(["CANCELLED", "COMPLETED"]),
  reason: z.string().min(1),
});

export type AdminBookingUpdateStatusFormValues = z.infer<
  typeof AdminBookingUpdateStatusSchema
>;

// res
export type AdminBookingStatusResponse = DataResponse<BookingCreateData>;
