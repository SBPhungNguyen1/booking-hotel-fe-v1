"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import CategoryIcon from "@/features/categories/components/CategoryIcon";
import {
  HOTEL_STAR_RATING_VALUES,
  HOTEL_TYPE_VALUES,
} from "@/features/hotels/utils/hotel-options";
import type { AmenityItem } from "@/features/amenities/types/amenity.type";
import { useLangStore } from "@/stores/use-lang-store";

import type { PublicHotelSearchState } from "../utils/public-hotel-query";
import { getLocalizedName } from "../utils/public-hotel-options";

interface PublicHotelFiltersProps {
  state: PublicHotelSearchState;
  onUpdate: (overrides: Partial<PublicHotelSearchState>) => void;
  onClear: () => void;
  amenityOptions: AmenityItem[];
  amenitiesLoading: boolean;
  amenitiesError: boolean;
  idPrefix?: string;
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 py-4 first:pt-0 last:pb-0">
      <h3 className="text-sm font-bold text-[#262626] dark:text-gray-50">
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function PublicHotelFilters({
  state,
  onUpdate,
  onClear,
  amenityOptions,
  amenitiesLoading,
  amenitiesError,
  idPrefix = "public-hotel-filters",
}: PublicHotelFiltersProps) {
  const t = useTranslations("public_hotel");
  const tType = useTranslations("hotel_type");
  const language = useLangStore((store) => store.language);

  // Text fields are applied on demand so typing does not refetch per keystroke.
  const [city, setCity] = useState(state.city);
  const [district, setDistrict] = useState(state.district);
  const [minPrice, setMinPrice] = useState(
    state.min_price !== undefined ? String(state.min_price) : ""
  );
  const [maxPrice, setMaxPrice] = useState(
    state.max_price !== undefined ? String(state.max_price) : ""
  );

  const applyTextFilters = () => {
    const parsePrice = (value: string): number | undefined => {
      if (!value.trim()) return undefined;
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
    };

    onUpdate({
      city: city.trim(),
      district: district.trim(),
      min_price: parsePrice(minPrice),
      max_price: parsePrice(maxPrice),
      page: 1,
    });
  };

  const toggleAmenity = (id: string, checked: boolean) => {
    const next = checked
      ? [...state.amenity_ids, id]
      : state.amenity_ids.filter((amenityId) => amenityId !== id);
    onUpdate({ amenity_ids: next, page: 1 });
  };

  const hasActiveFilters =
    !!state.city ||
    !!state.district ||
    !!state.hotel_type ||
    !!state.star_rating ||
    state.amenity_ids.length > 0 ||
    state.min_price !== undefined ||
    state.max_price !== undefined;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#003580] dark:text-white">
          {t("filters_title")}
        </h2>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!hasActiveFilters}
          onClick={onClear}
          className="gap-1 text-[#0071c2] hover:bg-[#f0f6ff] hover:text-[#003580] disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("clear_filters")}
        </Button>
      </div>

      <Separator className="mt-3" />

      {/* Location + price (applied together) */}
      <FilterSection title={t("filter_city")}>
        <div className="space-y-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-city`} className="sr-only">
              {t("filter_city")}
            </Label>
            <Input
              id={`${idPrefix}-city`}
              value={city}
              onChange={(event) => setCity(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") applyTextFilters();
              }}
              placeholder={t("filter_city_placeholder")}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-district`} className="sr-only">
              {t("filter_district")}
            </Label>
            <Input
              id={`${idPrefix}-district`}
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") applyTextFilters();
              }}
              placeholder={t("filter_district_placeholder")}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5 pt-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
              {t("filter_price")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor={`${idPrefix}-min-price`} className="sr-only">
                  {t("min_price")}
                </Label>
                <Input
                  id={`${idPrefix}-min-price`}
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") applyTextFilters();
                  }}
                  placeholder={t("min_price")}
                  className="h-10"
                />
              </div>

              <div>
                <Label htmlFor={`${idPrefix}-max-price`} className="sr-only">
                  {t("max_price")}
                </Label>
                <Input
                  id={`${idPrefix}-max-price`}
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") applyTextFilters();
                  }}
                  placeholder={t("max_price")}
                  className="h-10"
                />
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={applyTextFilters}
            className="h-10 w-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            {t("apply")}
          </Button>
        </div>
      </FilterSection>

      <Separator />

      {/* Property type — API accepts a single hotel_type, so single-select */}
      <FilterSection title={t("filter_type")}>
        <div className="space-y-2">
          {HOTEL_TYPE_VALUES.map((type) => {
            const id = `${idPrefix}-type-${type}`;
            return (
              <label
                key={type}
                htmlFor={id}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-[#262626] dark:text-gray-200"
              >
                <Checkbox
                  id={id}
                  checked={state.hotel_type === type}
                  onCheckedChange={(checked) =>
                    onUpdate({
                      hotel_type: checked ? type : "",
                      page: 1,
                    })
                  }
                />
                {tType(type)}
              </label>
            );
          })}
        </div>
      </FilterSection>

      <Separator />

      {/* Star rating — API accepts a single star_rating */}
      <FilterSection title={t("filter_star_rating")}>
        <div className="space-y-2">
          {HOTEL_STAR_RATING_VALUES.map((rating) => {
            const id = `${idPrefix}-star-${rating}`;
            return (
              <label
                key={rating}
                htmlFor={id}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-[#262626] dark:text-gray-200"
              >
                <Checkbox
                  id={id}
                  checked={state.star_rating === rating}
                  onCheckedChange={(checked) =>
                    onUpdate({
                      star_rating: checked ? rating : "",
                      page: 1,
                    })
                  }
                />
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-[#febb02] text-[#febb02]" />
                  {t("star_option", { count: rating })}
                </span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      <Separator />

      {/* Amenities — multi-select */}
      <FilterSection title={t("filter_amenities")}>
        {amenitiesLoading ? (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("amenities_loading")}
          </p>
        ) : amenitiesError ? (
          <p className="text-sm text-[#a80d18] dark:text-red-300">
            {t("amenities_error")}
          </p>
        ) : amenityOptions.length === 0 ? (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("amenities_error")}
          </p>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {amenityOptions.map((amenity) => {
              const id = `${idPrefix}-amenity-${amenity.id}`;
              return (
                <label
                  key={amenity.id}
                  htmlFor={id}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-[#262626] dark:text-gray-200"
                >
                  <Checkbox
                    id={id}
                    checked={state.amenity_ids.includes(amenity.id)}
                    onCheckedChange={(checked) =>
                      toggleAmenity(amenity.id, !!checked)
                    }
                  />
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                    <CategoryIcon name={amenity.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 truncate">
                    {getLocalizedName(amenity, language)}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </FilterSection>
    </div>
  );
}
