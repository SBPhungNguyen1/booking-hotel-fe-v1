import type { useTranslations } from "next-intl";

type TFunction = ReturnType<typeof useTranslations>;

interface AmenityValidationIssue {
  code?: string;
  path?: readonly PropertyKey[];
}

/**
 * Maps amenity form validation issues to localized messages while reusing the
 * existing amenity Zod schemas.
 */
export const createAmenityErrorMap =
  (t: TFunction) =>
  (issue: AmenityValidationIssue): string | undefined => {
    const field = issue.path?.[0];

    switch (field) {
      case "category_id":
        return t("validation.category_required");

      case "name_en":
        return t("validation.name_en_required");

      case "name_vi":
        return t("validation.name_vi_required");

      case "slug":
        return t("validation.slug_required");

      case "icon":
        return t("validation.icon_required");

      default:
        return undefined;
    }
  };
