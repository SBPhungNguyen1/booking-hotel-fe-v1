"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useCategory from "@/features/categories/hooks/use-category";
import { slugify } from "@/features/categories/utils/category-slug";

import useAmenity from "../hooks/use-amenity";
import {
  AmenityCreateSchema,
  type AmenityCreateFormValues,
} from "../types/amenity.type";
import AmenityCategorySelect from "./AmenityCategorySelect";
import AmenityIconPicker from "./AmenityIconPicker";
import { AMENITY_CATEGORY_OPTIONS_QUERY } from "../utils/amenity-options-query";
import { createAmenityErrorMap } from "../utils/amenity-validation";

const AMENITIES_URI = "/admin/amenities";

export default function AmenityCreatePage() {
  const t = useTranslations("index");
  const router = useRouter();

  const { useAmenityCreate } = useAmenity();
  const { mutate: createAmenity, isPending } = useAmenityCreate();

  const { useCategoryList } = useCategory();
  const { data: categoryData, isLoading: isLoadingCategories } =
    useCategoryList(AMENITY_CATEGORY_OPTIONS_QUERY);

  // Keep track of manual slug edits so auto-generation never overwrites them.
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<AmenityCreateFormValues>({
    resolver: zodResolver(AmenityCreateSchema, {
      error: createAmenityErrorMap(t),
    }),
    defaultValues: {
      category_id: "",
      name_en: "",
      name_vi: "",
      slug: "",
      icon: "",
    },
  });

  const selectedCategoryId = useWatch({
    control,
    name: "category_id",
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

  const onSubmit = (data: AmenityCreateFormValues) => {
    createAmenity(data, {
      onSuccess: () => {
        toast.add({
          type: "success",
          description: t("amenity_form.create.success"),
          priority: "high",
        });

        router.push(AMENITIES_URI);
      },
    });
  };

  const hasCategories = (categoryData?.data?.items ?? []).length > 0;
  const submitDisabled = isPending || isLoadingCategories || !hasCategories;

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(AMENITIES_URI)}
          className="shrink-0"
          aria-label={t("amenity_form.back_to_amenities")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("amenity_form.create.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("amenity_form.create.subtitle")}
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
              <Sparkles className="h-5 w-5" />
              {t("amenity_form.information")}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Category */}
              <div className="sm:col-span-2">
                <AmenityCategorySelect
                  value={selectedCategoryId ?? ""}
                  onChange={(value) =>
                    setValue("category_id", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                  error={errors.category_id}
                />
              </div>

              {/* English name */}
              <div className="space-y-1.5">
                <Label htmlFor="name_en">{t("amenity_form.name_en")}</Label>

                <Input
                  id="name_en"
                  placeholder={t("amenity_form.placeholders.name_en")}
                  autoComplete="off"
                  {...register("name_en", {
                    onChange: handleNameEnChange,
                  })}
                />

                <ErrorInput inputError={errors.name_en} />
              </div>

              {/* Vietnamese name */}
              <div className="space-y-1.5">
                <Label htmlFor="name_vi">{t("amenity_form.name_vi")}</Label>

                <Input
                  id="name_vi"
                  placeholder={t("amenity_form.placeholders.name_vi")}
                  autoComplete="off"
                  {...register("name_vi")}
                />

                <ErrorInput inputError={errors.name_vi} />
              </div>

              {/* Slug */}
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="slug">{t("amenity_form.slug")}</Label>

                <Input
                  id="slug"
                  placeholder={t("amenity_form.placeholders.slug")}
                  autoComplete="off"
                  {...register("slug", {
                    onChange: () => {
                      setSlugTouched(true);
                    },
                  })}
                />

                <p className="text-xs text-[#595959] dark:text-gray-400">
                  {t("amenity_form.slug_hint")}
                </p>

                <ErrorInput inputError={errors.slug} />
              </div>

              {/* Icon */}
              <div className="sm:col-span-2">
                <AmenityIconPicker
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
              onClick={() => router.push(AMENITIES_URI)}
            >
              {t("cancel")}
            </Button>

            <Button
              type="submit"
              disabled={submitDisabled}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending
                ? t("amenity_form.creating")
                : t("amenity_form.create.submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
