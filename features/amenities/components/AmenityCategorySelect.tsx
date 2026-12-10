"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Tags } from "lucide-react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ErrorInput from "@/components/ErrorInput";

import useCategory from "@/features/categories/hooks/use-category";
import type { CategoryItem } from "@/features/categories/types/category.type";
import type { FieldError } from "react-hook-form";

import { AMENITY_CATEGORY_OPTIONS_QUERY } from "../utils/amenity-options-query";

export interface AmenityCategoryOption {
  id: string;
  name_en: string;
  name_vi: string;
}

interface AmenityCategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: FieldError;
  currentCategory?: AmenityCategoryOption;
}

export default function AmenityCategorySelect({
  value,
  onChange,
  error,
  currentCategory,
}: AmenityCategorySelectProps) {
  const t = useTranslations("index");

  const { useCategoryList } = useCategory();
  const { data, isLoading, isError } = useCategoryList(
    AMENITY_CATEGORY_OPTIONS_QUERY
  );

  const options = useMemo<AmenityCategoryOption[]>(() => {
    const categories = data?.data?.items ?? [];
    const mapped = categories.map((category: CategoryItem) => ({
      id: category.id,
      name_en: category.name_en,
      name_vi: category.name_vi,
    }));

    if (
      currentCategory &&
      !mapped.some((category) => category.id === currentCategory.id)
    ) {
      return [currentCategory, ...mapped];
    }

    return mapped;
  }, [data, currentCategory]);

  const items = options.map((option) => ({
    value: option.id,
    label: option.name_en,
  }));

  const isEmpty = !isLoading && !isError && options.length === 0;

  return (
    <div className="space-y-1.5">
      <Label htmlFor="amenity-category">{t("amenity_form.category")}</Label>

      <Select
        id="amenity-category"
        value={value || null}
        items={items}
        onValueChange={(nextValue) => onChange(nextValue ?? "")}
        disabled={isLoading || isEmpty}
      >
        <SelectTrigger
          aria-label={t("amenity_form.category")}
          aria-invalid={!!error}
        >
          <SelectValue placeholder={t("amenity_form.select_category")} />
        </SelectTrigger>

        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              <span className="flex min-w-0 flex-col items-start">
                <span className="truncate font-medium">{option.name_en}</span>
                <span className="truncate text-xs text-[#595959] dark:text-gray-400">
                  {option.name_vi}
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <p className="flex items-center gap-1.5 text-xs text-[#595959] dark:text-gray-400">
        <Tags className="h-3.5 w-3.5" />
        {t("amenity_form.category_hint")}
      </p>

      {isLoading && (
        <p className="text-xs text-[#595959] dark:text-gray-400">
          {t("amenity_form.loading_categories")}
        </p>
      )}

      {isError && (
        <p className="text-xs font-medium text-destructive">
          {t("amenity_form.load_categories_error")}
        </p>
      )}

      {isEmpty && (
        <p className="text-xs font-medium text-destructive">
          {t("amenity_form.no_categories")}
        </p>
      )}

      <ErrorInput inputError={error} />
    </div>
  );
}
