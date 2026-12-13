import { PaymentData } from "@/features/payments/types/payment.type";
import { DataResponse } from "@/types/data-response.type";

// GET /api/partner/bookings/{bookingId}/payments
// res
export type PartnerBookingPaymentsResponse = DataResponse<PaymentData[]>;

// POST /api/partner/bookings/{bookingId}/payments/{paymentId}/confirm-cash
// only CASH payments of a confirmed booking owned by the partner can be collected. The call is idempotent.
// res
export type PartnerPaymentConfirmCashResponse = DataResponse<PaymentData>;
