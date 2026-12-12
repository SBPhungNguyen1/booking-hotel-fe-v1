// PARTNER

import { BookingCreateData } from "@/features/bookings/types/booking.type";
import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";

// GET /api/partner/bookings
// req
export class PartnerBookingQuery extends QueryRequest {
  status?: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "EXPIRED";
  booking_code?: string;
  payment_status?: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  check_in_from?: string; // YYYY-MM-DD
  check_in_to?: string; // YYYY-MM-DD
  hotel_id?: string; // UUID, must belong to the partner
}

// res
export type PartnerBookingListResponse = TableResponse<BookingCreateData>;

// GET /api/partner/bookings/{id}
export type PartnerBookingDetailResponse = DataResponse<BookingCreateData>;

// POST /api/partner/bookings/{id}/cancel
// cancel an eligible booking of an owned hotel
export type PartnerBookingDeleteResponse = DataResponse<BookingCreateData>;
