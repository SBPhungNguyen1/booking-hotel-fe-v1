/**
 * The backend configures the Stripe success URL with only
 * `?session_id={CHECKOUT_SESSION_ID}` appended, and the cancel URL with no
 * parameters at all. Neither carries the internal payment or booking id,
 * and there is no backend endpoint that resolves a Stripe session id to a
 * payment.
 *
 * To still load the real payment state after the redirect (a redirect is
 * never proof of payment), the frontend stores the ids it received from the
 * payment-initiation response in sessionStorage right before leaving for
 * Stripe. The result pages read them back and fetch the payment state from
 * the backend. Refreshing a result page therefore only re-reads the same
 * stored ids and never creates a new payment or booking.
 */

export interface PaymentResultContext {
  paymentId: string;
  bookingId: string;
}

const STORAGE_KEY = "booking-payment-result-context";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: string | null | undefined): value is string =>
  typeof value === "string" && UUID_PATTERN.test(value.trim());

export const savePaymentResultContext = (context: PaymentResultContext) => {
  if (typeof window === "undefined") return;
  if (!isUuid(context.paymentId) || !isUuid(context.bookingId)) return;

  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        paymentId: context.paymentId.trim(),
        bookingId: context.bookingId.trim(),
      })
    );
  } catch {
    // Storage may be unavailable (private mode, quota). The result pages
    // fall back to an indeterminate state with a link to My bookings.
  }
};

export const readPaymentResultContext = (): PaymentResultContext | null => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PaymentResultContext>;

    if (!isUuid(parsed.paymentId) || !isUuid(parsed.bookingId)) return null;

    return { paymentId: parsed.paymentId.trim(), bookingId: parsed.bookingId.trim() };
  } catch {
    return null;
  }
};
