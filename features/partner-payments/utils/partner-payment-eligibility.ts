import { isConfirmCashEligible } from "@/features/payments/utils/confirm-cash-eligibility";

/**
 * Partner-facing alias of the shared confirm-cash eligibility rule.
 * Ownership by the partner is enforced by the backend, not here.
 */
export const isPartnerPaymentConfirmCashEligible = isConfirmCashEligible;
