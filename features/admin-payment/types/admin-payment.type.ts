import { PaymentData } from "@/features/payments/types/payment.type";
import { DataResponse } from "@/types/data-response.type";

// GET /api/admin/bookings/{bookingId}/payments
export type AdminBookingPaymentsResponse = DataResponse<PaymentData[]>;

// POST /api/admin/bookings/{bookingId}/payments/{paymentId}/confirm-cash
// only CASH payments of a confirmed booking owned by the partner can be collected. The call is idempotent.
// res
export type AdminPaymentConfirmCashResponse = DataResponse<PaymentData>;
