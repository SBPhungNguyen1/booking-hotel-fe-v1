"use client";

import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";

import CategoryIcon from "@/features/categories/components/CategoryIcon";
import { useLangStore } from "@/stores/use-lang-store";

import type { HotelPublicAmenityItem } from "../types/public-hotel.type";
import {
  getLocalizedName,
  groupAmenitiesByCategory,
} from "../utils/public-hotel-options";

interface PublicHotelAmenitiesProps {
  amenities: HotelPublicAmenityItem[];
  isLoading?: boolean;
  isError?: boolean;
}

export default function PublicHotelAmenities({
  amenities,
  isLoading,
  isError,
}: PublicHotelAmenitiesProps) {
  const t = useTranslations("public_hotel");
  const language = useLangStore((store) => store.language);

  const groups = groupAmenitiesByCategory(amenities);

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#1c1f26]">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <Sparkles className="h-5 w-5 text-[#0071c2]" />
        {t("amenities")}
      </h2>

      {isLoading ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : isError && amenities.length === 0 ? (
        <p className="mt-3 text-sm text-[#a80d18] dark:text-red-300">
          {t("amenities_load_error")}
        </p>
      ) : amenities.length === 0 ? (
        <p className="mt-3 text-sm text-[#595959] dark:text-gray-400">
          {t("amenities_empty")}
        </p>
      ) : (
        <div className="mt-5 space-y-6">
          {groups.map((group) => (
            <div key={group.categoryId}>
              <h3 className="text-sm font-bold text-[#262626] dark:text-gray-100">
                {group.category
                  ? getLocalizedName(group.category, language)
                  : t("other_category")}
              </h3>

              <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {group.items.map((amenity) => (
                  <li
                    key={amenity.id}
                    className="flex items-center gap-3 rounded-[3px] border border-[#dbe5f1] bg-[#f2f8fd] p-3 dark:border-white/10 dark:bg-white/5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white text-[#0071c2] shadow-sm dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                      <CategoryIcon name={amenity.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 text-sm font-medium text-[#1a1a1a] dark:text-gray-50">
                      {getLocalizedName(amenity, language)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
