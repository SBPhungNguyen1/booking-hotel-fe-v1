import type { useTranslations } from "next-intl";

type TFunction = ReturnType<typeof useTranslations>;

interface CancellationValidationIssue {
  path?: readonly PropertyKey[];
}

/**
 * Maps cancellation policy form validation issues to localized messages while
 * reusing the existing cancellation policy Zod schemas.
 */
export const createCancellationPolicyErrorMap =
  (t: TFunction) =>
  (issue: CancellationValidationIssue): string | undefined => {
    const [field, , nestedField] = issue.path ?? [];

    switch (field) {
      case "name":
        return t("validation.name_required");

      case "description":
        return t("validation.description_required");

      case "rules":
        if (nestedField === "hours_before_checkin") {
          return t("validation.hours_min");
        }

        if (nestedField === "refund_percentage") {
          return t("validation.refund_range");
        }

        if (nestedField === "display_order") {
          return t("validation.display_order_min");
        }

        return t("validation.rules_required");

      default:
        return undefined;
    }
  };

/**
 * Maps cancellation rule form validation issues to localized messages. The rule
 * form uses the same field names at the top level.
 */
export const createCancellationRuleErrorMap =
  (t: TFunction) =>
  (issue: CancellationValidationIssue): string | undefined => {
    const [field] = issue.path ?? [];

    switch (field) {
      case "hours_before_checkin":
        return t("validation.hours_min");

      case "refund_percentage":
        return t("validation.refund_range");

      case "display_order":
        return t("validation.display_order_min");

      default:
        return undefined;
    }
  };
