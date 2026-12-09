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
        return t("partner_form.validation.business_name_required");

      case "business_phone":
        return t("partner_form.validation.business_phone_invalid");

      case "business_email":
        return t("partner_form.validation.business_email_invalid");

      case "tax_code":
        return t("partner_form.validation.tax_code_required");

      case "user_id":
        return t("partner_form.validation.user_required");

      default:
        return undefined;
    }
  };
