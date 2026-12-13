// CUSTOMER only
import { DataResponse } from "@/types/data-response.type";
import { z } from "zod";

// CUSTOMER only

// POST /api/bookings/{bookingId}/payments
// req
export const PaymentInitiateSchema = z.object({
  payment_method: z.enum(["CASH", "STRIPE"]),
});

export type PaymentInitiateFormValues = z.infer<typeof PaymentInitiateSchema>;

// res
export interface PaymentInitiateData {
  payment_id: string;
  payment_method: "CASH" | "STRIPE" | "MOMO";
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  payment_url: string | null;
}

export type PaymentInitiateResponse = DataResponse<PaymentInitiateData>;

// GET /api/bookings/{bookingId}/payments
// res
export interface PaymentData {
  id: string;
  booking_id: string;
  amount: string;
  currency: string;
  payment_method: "CASH" | "STRIPE" | "MOMO";
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  provider: string;
  provider_reference: string | null;
  payment_url: string | null;
  transaction_reference: string | null;
  paid_at: string | null;
  failed_at: string | null;
  failure_reason: string | null;
  collected_by_id: string | null;
  collected_at: string | null;
  created_at: string;
}

export type BookingPaymentsResponse = DataResponse<PaymentData[]>;

// GET /api/payments/{id}
// res
export type PaymentDetailResponse = DataResponse<PaymentData>;
