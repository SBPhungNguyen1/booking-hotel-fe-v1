import type { useTranslations } from "next-intl";

type TFunction = ReturnType<typeof useTranslations>;

interface PartnerValidationIssue {
  code?: string;
  path?: readonly PropertyKey[];
}

/**
 * Maps partner form validation issues to localized messages while reusing the
 * existing partner Zod schemas.
 */
export const createPartnerErrorMap =
  (t: TFunction) =>
  (issue: PartnerValidationIssue): string | undefined => {
    const field = issue.path?.[0];

    switch (field) {
      case "business_name":
        return t("validation.business_name_required");

      case "business_phone":
        return t("validation.business_phone_invalid");

      case "business_email":
        return t("validation.business_email_invalid");

      case "tax_code":
        return t("validation.tax_code_required");

      case "user_id":
        return t("validation.user_required");

      default:
        return undefined;
    }
  };
