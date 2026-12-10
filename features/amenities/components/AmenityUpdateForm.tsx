"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useAmenity from "../hooks/use-amenity";
import {
  AmenityUpdateSchema,
  type AmenityItem,
  type AmenityUpdateFormValues,
} from "../types/amenity.type";
import AmenityCategorySelect from "./AmenityCategorySelect";
import AmenityIconPicker from "./AmenityIconPicker";
import { createAmenityErrorMap } from "../utils/amenity-validation";

const AMENITIES_URI = "/admin/amenities";

interface AmenityUpdateFormProps {
  amenity: AmenityItem;
}

export default function AmenityUpdateForm({ amenity }: AmenityUpdateFormProps) {
  const t = useTranslations("index");
  const router = useRouter();

  const { useAmenityUpdate } = useAmenity();
  const { mutate: updateAmenity, isPending: isUpdating } = useAmenityUpdate();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<AmenityUpdateFormValues>({
    resolver: zodResolver(AmenityUpdateSchema, {
      error: createAmenityErrorMap(t),
    }),
    defaultValues: {
      category_id: amenity.category_id,
      name_en: amenity.name_en,
      name_vi: amenity.name_vi,
      slug: amenity.slug,
      icon: amenity.icon,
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

  const currentCategory = amenity.category
    ? {
        id: amenity.category.id,
        name_en: amenity.category.name_en,
        name_vi: amenity.category.name_vi,
      }
    : amenity.category_id
      ? {
          id: amenity.category_id,
          name_en: amenity.category_id,
          name_vi: "",
        }
      : undefined;

  const onSubmit = (data: AmenityUpdateFormValues) => {
    // Only send fields that are actually filled in so the optional PATCH
    // payload stays within the existing schema.
    const payload: AmenityUpdateFormValues = {};

    const categoryId = data.category_id?.trim();
    const nameEn = data.name_en?.trim();
    const nameVi = data.name_vi?.trim();
    const slug = data.slug?.trim();
    const icon = data.icon?.trim();

    if (categoryId) payload.category_id = categoryId;
    if (nameEn) payload.name_en = nameEn;
    if (nameVi) payload.name_vi = nameVi;
    if (slug) payload.slug = slug;
    if (icon) payload.icon = icon;

    updateAmenity(
      {
        id: amenity.id,
        data: payload,
      },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            description: t("amenity_form.update.success"),
            priority: "high",
          });

          router.push(`${AMENITIES_URI}/${amenity.id}`);
        },
      }
    );
  };

  return (
    <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                currentCategory={currentCategory}
              />
            </div>

            {/* English name */}
            <div className="space-y-1.5">
              <Label htmlFor="name_en">{t("amenity_form.name_en")}</Label>

              <Input
                id="name_en"
                placeholder={t("amenity_form.placeholders.name_en")}
                autoComplete="off"
                {...register("name_en")}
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
                {...register("slug")}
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
            disabled={isUpdating}
            onClick={() => router.push(`${AMENITIES_URI}/${amenity.id}`)}
          >
            {t("cancel")}
          </Button>

          <Button
            type="submit"
            disabled={isUpdating}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isUpdating
              ? t("amenity_form.updating")
              : t("amenity_form.update.submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
