/* eslint-disable @typescript-eslint/no-explicit-any */
import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// CUSTOMER only

// POST /api/bookings
// req
export const BookingCreateItemSchema = z.object({
  room_type_id: z.string().uuid(),
  quantity: z.number().int().min(1),
  adults: z.number().int().min(1),
  children: z.number().int().min(0),
});

export const BookingCreateSchema = z.object({
  hotel_id: z.string().uuid(),
  check_in_date: z.string(),
  check_out_date: z.string(),
  adults: z.number().int().min(1),
  children: z.number().int().min(0),
  guest_name: z.string().min(1),
  guest_email: z.string().email(),
  guest_phone: z.string().min(1),
  special_requests: z.string().optional(),
  items: z.array(BookingCreateItemSchema).min(1),
});

export type BookingCreateItemFormValues = z.infer<
  typeof BookingCreateItemSchema
>;

export type BookingCreateFormValues = z.infer<typeof BookingCreateSchema>;

// res
export interface BookingCancellationPolicyRuleSnapshot {
  displayOrder: number;
  refundPercentage: string;
  hoursBeforeCheckin: number;
}

export interface BookingCancellationPolicySnapshot {
  name: string;
  rules: BookingCancellationPolicyRuleSnapshot[];
  policyId: string;
  description: string;
}

export interface BookingNightItem {
  id: string;
  stay_date: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
}

export interface BookingItem {
  id: string;
  room_type_id: string;
  room_name_snapshot: string;
  quantity: number;
  adults: number;
  children: number;
  unit_price_snapshot: string;
  subtotal: string;
  nights: BookingNightItem[];
}

export interface BookingStatusHistoryItem {
  id: string;
  old_status: string | null;
  new_status: string;
  changed_by: string | null;
  note: string | null;
  created_at: string;
}

export interface BookingHotelItem {
  id: string;
  name: string;
}

export interface BookingPartnerItem {
  id: string;
  business_name: string;
}

export interface BookingCreateData {
  id: string;
  booking_code: string;
  customer_id: string;
  status: string;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  subtotal: string;
  discount_amount: string;
  total_amount: string;
  currency: string;
  special_requests: string | null;
  expires_at: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  completed_at: string | null;
  cancellation_policy_id: string | null;
  cancellation_policy_snapshot: BookingCancellationPolicySnapshot | null;
  cancellation_reason: string | null;
  cancellation_fee: string;
  refundable_amount: string;
  created_at: string;
  updated_at: string;
  items: BookingItem[];
  payments: unknown[];
  payment_status: string | null;
  status_history: BookingStatusHistoryItem[];
  hotels: BookingHotelItem[];
  partners: BookingPartnerItem[];
}

export type BookingCreateResponse = DataResponse<BookingCreateData>;

// POST /api/bookings/quote
// req
export const BookingQuoteSchema = z.object({
  hotel_id: z.string().uuid(),
  check_in_date: z.string(),
  check_out_date: z.string(),
  adults: z.number().int().min(1),
  children: z.number().int().min(0),
  items: z.array(BookingCreateItemSchema).min(1),
});

export type BookingQuoteFormValues = z.infer<typeof BookingQuoteSchema>;

// res
export interface BookingQuoteNightItem {
  stay_date: string;
  unit_price: string;
  subtotal: string;
  has_inventory: boolean;
  is_closed: boolean;
  available_rooms: number;
}

export interface BookingQuoteItem {
  room_type_id: string;
  room_name: string;
  quantity: number;
  adults: number;
  children: number;
  is_available: boolean;
  nights: BookingQuoteNightItem[];
  subtotal: string;
}

export interface BookingQuoteData {
  hotel_id: string;
  check_in_date: string;
  check_out_date: string;
  nights: number;
  currency: string;
  is_available: boolean;
  items: BookingQuoteItem[];
  subtotal: string;
  discount_amount: string;
  total_amount: string;
}

export type BookingQuoteResponse = DataResponse<BookingQuoteData>;

// GET /api/bookings/my
// req
export class BookingMyQuery extends QueryRequest {
  status?: string; // PENDING - CONFIRMED - CANCELLED - COMPLETED - EXPIRED
  booking_code?: string;
  payment_status?: string; // PENDING - SUCCESS - FAILED - REFUNDED
  check_in_from?: string; // 2026-12-01
  check_in_to?: string; // 2026-12-31
}

// res
export type BookingMyResponse = TableResponse<BookingCreateData>;

// GET /api/bookings/{id}
export type BookingDetailResponse = DataResponse<BookingCreateData>;

// POST /api/bookings/{id}/cancel
// Only PENDING or CONFIRMED bookings whose check-in has not passed can be cancelled. Inventory is released from persisted nightly snapshots exactly once, in the same transaction.
export type BookingCancelResponse = DataResponse<any>;
