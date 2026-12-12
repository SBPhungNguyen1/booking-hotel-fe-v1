import type { useTranslations } from "next-intl";

type TFunction = ReturnType<typeof useTranslations>;

interface RoomInventoryValidationIssue {
  code?: string;
  path?: readonly PropertyKey[];
}

/**
 * Maps the existing room inventory Zod schemas to localized validation messages.
 */
export const createRoomInventoryErrorMap =
  (t: TFunction) =>
  (issue: RoomInventoryValidationIssue): string | undefined => {
    const field = issue.path?.[0];

    switch (field) {
      case "date":
      case "start_date":
      case "end_date":
        return t("validation.date_invalid");

      case "total_rooms":
        return t("validation.total_rooms_min");

      case "price_per_night":
        return issue.code === "invalid_format"
          ? t("validation.price_per_night_invalid")
          : t("validation.price_per_night_min");

      default:
        return undefined;
    }
  };
