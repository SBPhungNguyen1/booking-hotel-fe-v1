import type { useTranslations } from "next-intl";

type TFunction = ReturnType<typeof useTranslations>;

interface CategoryValidationIssue {
  code?: string;
  path?: readonly PropertyKey[];
}

/**
 * Maps category form validation issues to localized messages while reusing the
 * existing category Zod schemas.
 */
export const createCategoryErrorMap =
  (t: TFunction) =>
  (issue: CategoryValidationIssue): string | undefined => {
    const field = issue.path?.[0];

    switch (field) {
      case "name_en":
        return t("category_form.validation.name_en_required");

      case "name_vi":
        return t("category_form.validation.name_vi_required");

      case "slug":
        return t("category_form.validation.slug_required");

      case "icon":
        return t("category_form.validation.icon_required");

      case "display_order":
        return t("category_form.validation.display_order_min");

      default:
        return undefined;
    }
  };
