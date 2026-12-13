const normalize = (value: string | null | undefined) =>
  value?.trim().toUpperCase() ?? "";

/**
 * Shared frontend mirror of the backend confirm-cash eligibility rules:
 * only CASH payments of a CONFIRMED booking can be collected, and only
 * while the payment is still PENDING (a SUCCESS payment is already
 * collected; FAILED/REFUNDED are terminal). Ownership/authorization
 * differs per surface (Partner vs Admin) and is enforced by the backend;
 * the confirm-cash calls are idempotent.
 */
export const isConfirmCashEligible = (
  payment: {
    payment_method?: string | null;
    status?: string | null;
  },
  bookingStatus: string | null | undefined
): boolean => {
  return (
    normalize(payment.payment_method) === "CASH" &&
    normalize(bookingStatus) === "CONFIRMED" &&
    normalize(payment.status) === "PENDING"
  );
};
