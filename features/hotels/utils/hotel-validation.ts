import type { useTranslations } from "next-intl";

type TFunction = ReturnType<typeof useTranslations>;

interface HotelValidationIssue {
  code?: string;
  path?: readonly PropertyKey[];
}

/**
 * Maps hotel form validation issues to localized messages while reusing the
 * existing hotel Zod schemas.
 */
export const createHotelErrorMap =
  (t: TFunction) =>
  (issue: HotelValidationIssue): string | undefined => {
    const field = issue.path?.[0];

    switch (field) {
      case "name":
        return t("validation.name_required");

      case "slug":
        return t("validation.slug_required");

      case "hotel_type":
        return t("validation.hotel_type_required");

      case "address":
        return t("validation.address_required");

      case "district":
        return t("validation.district_required");

      case "city":
        return t("validation.city_required");

      case "country":
        return t("validation.country_required");

      case "latitude":
        return t("validation.latitude_invalid");

      case "longitude":
        return t("validation.longitude_invalid");

      case "check_in_time":
        return t("validation.check_in_time_invalid");

      case "check_out_time":
        return t("validation.check_out_time_invalid");

      default:
        return undefined;
    }
  };
