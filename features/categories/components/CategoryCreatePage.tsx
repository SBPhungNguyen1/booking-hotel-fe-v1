"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Tags } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useCategory from "../hooks/use-category";
import {
  CategoryCreateSchema,
  type CategoryCreateFormValues,
} from "../types/category.type";
import CategoryIconPicker from "./CategoryIconPicker";
import { slugify } from "../utils/category-slug";
import { createCategoryErrorMap } from "../utils/category-validation";

const CATEGORIES_URI = "/admin/categories";

export default function CategoryCreatePage() {
  const t = useTranslations("index");
  const router = useRouter();

  const { useCategoryCreate } = useCategory();
  const { mutate: createCategory, isPending } = useCategoryCreate();

  // Keep track of manual slug edits so auto-generation never overwrites them.
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CategoryCreateFormValues>({
    resolver: zodResolver(CategoryCreateSchema, {
      error: createCategoryErrorMap(t),
    }),
    defaultValues: {
      name_en: "",
      name_vi: "",
      slug: "",
      icon: "",
      display_order: 1,
    },
  });

  const selectedIcon = useWatch({
    control,
    name: "icon",
  });

  const handleNameEnChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (slugTouched) return;

    setValue("slug", slugify(event.target.value), {
      shouldDirty: true,
    });
  };

  const onSubmit = (data: CategoryCreateFormValues) => {
    createCategory(data, {
      onSuccess: () => {
        toast.add({
          type: "success",
          description: t("category_form.create.success"),
          priority: "high",
        });

        router.push(CATEGORIES_URI);
      },
    });
  };

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(CATEGORIES_URI)}
          className="shrink-0"
          aria-label={t("category_form.back_to_categories")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("category_form.create.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("category_form.create.subtitle")}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >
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
                  {...register("name_en", {
                    onChange: handleNameEnChange,
                  })}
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
                  {...register("slug", {
                    onChange: () => {
                      setSlugTouched(true);
                    },
                  })}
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
                  {...register("display_order", { valueAsNumber: true })}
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
              disabled={isPending}
              onClick={() => router.push(CATEGORIES_URI)}
            >
              {t("cancel")}
            </Button>

            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending
                ? t("category_form.creating")
                : t("category_form.create.submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
