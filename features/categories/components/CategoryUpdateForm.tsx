"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Tags } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useCategory from "../hooks/use-category";
import {
  CategoryUpdateSchema,
  type CategoryItem,
  type CategoryUpdateFormValues,
} from "../types/category.type";
import CategoryIconPicker from "./CategoryIconPicker";
import { createCategoryErrorMap } from "../utils/category-validation";

const CATEGORIES_URI = "/admin/categories";

interface CategoryUpdateFormProps {
  category: CategoryItem;
}

export default function CategoryUpdateForm({
  category,
}: CategoryUpdateFormProps) {
  const t = useTranslations("index");
  const router = useRouter();

  const { useCategoryUpdate } = useCategory();
  const { mutate: updateCategory, isPending: isUpdating } = useCategoryUpdate();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CategoryUpdateFormValues>({
    resolver: zodResolver(CategoryUpdateSchema, {
      error: createCategoryErrorMap(t),
    }),
    defaultValues: {
      name_en: category.name_en,
      name_vi: category.name_vi,
      slug: category.slug,
      icon: category.icon,
      display_order: category.display_order,
    },
  });

  const selectedIcon = useWatch({
    control,
    name: "icon",
  });

  const onSubmit = (data: CategoryUpdateFormValues) => {
    // Only send fields that are actually filled in so the optional PATCH
    // payload stays within the existing schema.
    const payload: CategoryUpdateFormValues = {};

    const nameEn = data.name_en?.trim();
    const nameVi = data.name_vi?.trim();
    const slug = data.slug?.trim();
    const icon = data.icon?.trim();

    if (nameEn) payload.name_en = nameEn;
    if (nameVi) payload.name_vi = nameVi;
    if (slug) payload.slug = slug;
    if (icon) payload.icon = icon;

    if (
      typeof data.display_order === "number" &&
      Number.isFinite(data.display_order) &&
      data.display_order >= 1
    ) {
      payload.display_order = data.display_order;
    }

    updateCategory(
      {
        id: category.id,
        data: payload,
      },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            description: t("category_form.update.success"),
            priority: "high",
          });

          router.push(`${CATEGORIES_URI}/${category.id}`);
        },
      }
    );
  };

  return (
    <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <Tags className="h-5 w-5" />
            {t("category_form.information")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* English name */}
            <div className="space-y-1.5">
              <Label htmlFor="name_en">{t("category_form.name_en")}</Label>

              <Input
                id="name_en"
                placeholder={t("category_form.placeholders.name_en")}
                autoComplete="off"
                {...register("name_en")}
              />

              <ErrorInput inputError={errors.name_en} />
            </div>

            {/* Vietnamese name */}
            <div className="space-y-1.5">
              <Label htmlFor="name_vi">{t("category_form.name_vi")}</Label>

              <Input
                id="name_vi"
                placeholder={t("category_form.placeholders.name_vi")}
                autoComplete="off"
                {...register("name_vi")}
              />

              <ErrorInput inputError={errors.name_vi} />
            </div>

            {/* Slug */}
            <div className="space-y-1.5">
              <Label htmlFor="slug">{t("category_form.slug")}</Label>

              <Input
                id="slug"
                placeholder={t("category_form.placeholders.slug")}
                autoComplete="off"
                {...register("slug")}
              />

              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("category_form.slug_hint")}
              </p>

              <ErrorInput inputError={errors.slug} />
            </div>

            {/* Display order */}
            <div className="space-y-1.5">
              <Label htmlFor="display_order">
                {t("category_form.display_order")}
              </Label>

              <Input
                id="display_order"
                type="number"
                min={1}
                step={1}
                {...register("display_order", {
                  setValueAs: (value) =>
                    value === "" || value === null || value === undefined
                      ? undefined
                      : Number(value),
                })}
              />

              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("category_form.display_order_hint")}
              </p>

              <ErrorInput inputError={errors.display_order} />
            </div>

            {/* Icon */}
            <div className="sm:col-span-2">
              <CategoryIconPicker
                value={selectedIcon ?? ""}
                onChange={(iconName) =>
                  setValue("icon", iconName, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                error={errors.icon}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-5 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isUpdating}
            onClick={() => router.push(`${CATEGORIES_URI}/${category.id}`)}
          >
            {t("cancel")}
          </Button>

          <Button
            type="submit"
            disabled={isUpdating}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isUpdating
              ? t("category_form.updating")
              : t("category_form.update.submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
