import type { RefundData } from "../types/refund.type";

const normalize = (value: string | null | undefined) =>
  value?.trim().toUpperCase() ?? "";

const isManualPaymentMethod = (paymentMethod: string | null | undefined) =>
  normalize(paymentMethod) === "CASH";

const isOnlinePaymentMethod = (paymentMethod: string | null | undefined) => {
  const method = normalize(paymentMethod);

  return method.length > 0 && method !== "CASH";
};

/**
 * Frontend mirror of the backend refund-action eligibility rules. The
 * backend remains the source of truth; these checks only hide actions that
 * cannot succeed so the UI never offers a known-doomed request.
 *
 * The backend contract (see the refund types) is:
 * - Confirm: an admin manually confirms a refund with a manual reference.
 *   This only applies to PENDING refunds that have not been submitted to a
 *   payment provider (`provider_refund_id` is still null) and do not belong
 *   to an online payment.
 * - Retry: only PENDING refunds that were never submitted to the provider,
 *   or definitively FAILED refunds (the backend recorded `failed_at`), can
 *   be retried. A PROCESSING refund — or a PENDING refund that already has a
 *   `provider_refund_id` — has an unknown outcome and must never be sent
 *   again from the UI. SUCCEEDED is terminal.
 * - Refresh: reconcile an online refund with its provider. Only refunds
 *   that were submitted to a provider (non-null `provider_refund_id`) and
 *   have not reached a terminal outcome can be refreshed.
 *
 * `paymentMethod` is the backend-provided method of the linked payment
 * (when the caller could load it); it distinguishes manual cash refunds
 * from online provider refunds. When it is unknown, the refund fields
 * alone drive the decision, conservatively.
 */
export const canConfirmRefund = (
  refund: Pick<RefundData, "status" | "provider_refund_id">,
  paymentMethod?: string | null
): boolean => {
  return (
    normalize(refund.status) === "PENDING" &&
    !refund.provider_refund_id &&
    !isOnlinePaymentMethod(paymentMethod)
  );
};

export const canRetryRefund = (
  refund: Pick<
    RefundData,
    "status" | "provider_refund_id" | "failed_at"
  >,
  paymentMethod?: string | null
): boolean => {
  if (isManualPaymentMethod(paymentMethod)) return false;

  const status = normalize(refund.status);

  if (
    status === "PENDING" &&
    !refund.provider_refund_id &&
    isOnlinePaymentMethod(paymentMethod)
  ) {
    return true;
  }

  if (status === "FAILED" && Boolean(refund.failed_at)) {
    return true;
  }

  return false;
};

export const canRefreshRefund = (
  refund: Pick<RefundData, "status" | "provider_refund_id">,
  paymentMethod?: string | null
): boolean => {
  if (isManualPaymentMethod(paymentMethod)) return false;

  const status = normalize(refund.status);

  return (
    Boolean(refund.provider_refund_id) &&
    (status === "PROCESSING" || status === "PENDING")
  );
};
