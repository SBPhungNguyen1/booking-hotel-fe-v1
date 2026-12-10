"use client";

import { useTranslations } from "next-intl";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { PUBLIC_HOTEL_SORT_OPTIONS } from "../utils/public-hotel-options";

interface PublicHotelSortProps {
  sortBy: string;
  sortOrder: string;
  onChange: (next: { sortBy: string; sortOrder: string }) => void;
}

export default function PublicHotelSort({
  sortBy,
  sortOrder,
  onChange,
}: PublicHotelSortProps) {
  const t = useTranslations("public_hotel");

  const composite = `${sortBy}:${sortOrder}`;
  const activeOption = PUBLIC_HOTEL_SORT_OPTIONS.find(
    (option) => option.value === composite
  );

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="public-hotel-sort"
        className="hidden shrink-0 text-sm font-medium text-[#595959] dark:text-gray-400 sm:block"
      >
        {t("sort_label")}:
      </label>

      <Select
        value={activeOption?.value ?? PUBLIC_HOTEL_SORT_OPTIONS[0].value}
        onValueChange={(value) => {
          if (!value) return;
          const [nextSortBy, nextSortOrder] = value.split(":");
          onChange({
            sortBy: nextSortBy ?? "created_at",
            sortOrder: nextSortOrder === "ASC" ? "ASC" : "DESC",
          });
        }}
      >
        <SelectTrigger id="public-hotel-sort" className="h-11 w-full bg-white sm:w-56 dark:bg-[#252b36]">
          <SelectValue placeholder={t("sort_label")}>
            {activeOption ? t(activeOption.labelKey) : null}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          {PUBLIC_HOTEL_SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {t(option.labelKey)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
