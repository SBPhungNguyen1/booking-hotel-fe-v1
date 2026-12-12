import type { useTranslations } from "next-intl";

type TFunction = ReturnType<typeof useTranslations>;

interface BookingValidationIssue {
  code?: string;
  path?: readonly PropertyKey[];
}

/**
 * Maps the booking creation Zod schema issues for the guest fields to
 * localized validation messages.
 */
export const createBookingErrorMap =
  (t: TFunction) =>
  (issue: BookingValidationIssue): string | undefined => {
    const field = issue.path?.[0];

    switch (field) {
      case "guest_name":
        return t("validation.guest_name_required");

      case "guest_email":
        return t("validation.guest_email_invalid");

      case "guest_phone":
        return t("validation.guest_phone_required");

      default:
        return undefined;
    }
  };
