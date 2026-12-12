import type {
  CancellationPolicyDetailResponse,
  CancellationPolicyItem,
  CancellationPolicyRule,
  CancellationPolicyRulesResponse,
} from "../types/cancellation.type";

/**
 * The detail response is declared with the table response shape, while the
 * backend returns the policy itself. Accept either envelope so the UI reads the
 * policy without changing the existing type contract.
 */
export const extractCancellationPolicy = (
  response: CancellationPolicyDetailResponse | undefined
): CancellationPolicyItem | undefined => {
  const data = response?.data as
    | CancellationPolicyItem
    | { items?: CancellationPolicyItem[] }
    | undefined;

  if (!data) return undefined;

  if ("items" in data) {
    return data.items?.[0];
  }

  return data as CancellationPolicyItem;
};

/**
 * The rules response is declared with a single-rule data type, while the
 * backend returns a list. Accept either shape without changing the contract.
 */
export const extractCancellationRules = (
  response: CancellationPolicyRulesResponse | undefined
): CancellationPolicyRule[] => {
  const data = response?.data as
    | CancellationPolicyRule
    | CancellationPolicyRule[]
    | { items?: CancellationPolicyRule[] }
    | undefined;

  if (!data) return [];

  if (Array.isArray(data)) return data;

  if ("items" in data) return data.items ?? [];

  return [data as CancellationPolicyRule];
};
