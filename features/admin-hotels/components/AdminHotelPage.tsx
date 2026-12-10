"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/table/DataTable";

import useAmenity from "@/features/amenities/hooks/use-amenity";
import { AmenityQuery } from "@/features/amenities/types/amenity.type";
import {
  HOTEL_STAR_RATING_VALUES,
  HOTEL_TYPE_VALUES,
} from "@/features/hotels/utils/hotel-options";

import { useAdminHotels } from "../hooks/use-admin-hotel";
import {
  HotelAdminQuery,
  type HotelAdminItem,
} from "../types/admin-hotel.type";
import type { AdminHotelAction } from "../utils/admin-hotel-options";
import AdminHotelActionDialogs, {
  type AdminHotelActionTarget,
} from "./AdminHotelActionDialogs";
import { getAdminHotelColumns } from "./columns";

const ADMIN_HOTELS_URI = "/admin/hotels";

const ALL_VALUE = "all";

const AMENITY_OPTIONS_QUERY: AmenityQuery = (() => {
  const query = new AmenityQuery();
  query.page = 1;
  query.limit = 100;
  query.sort_by = "name_en";
  query.sort_order = "ASC";

  return query;
})();

interface AdminHotelFilterState {
  keyword: string;
  city: string;
  district: string;
  hotel_type: string;
  star_rating: string;
  amenity_ids: string[];
}

const createEmptyFilters = (): AdminHotelFilterState => ({
  keyword: "",
  city: "",
  district: "",
  hotel_type: "",
  star_rating: "",
  amenity_ids: [],
});

const buildQuery = ({
  page,
  limit,
  filters,
}: {
  page: number;
  limit: number;
  filters: AdminHotelFilterState;
}): HotelAdminQuery => {
  const query = new HotelAdminQuery();

  query.page = page;
  query.limit = limit;
  query.sort_by = "created_at";
  query.sort_order = "DESC";

  if (filters.keyword.trim()) {
    query.keyword = filters.keyword.trim();
  }

  if (filters.city.trim()) {
    query.city = filters.city.trim();
  }

  if (filters.district.trim()) {
    query.district = filters.district.trim();
  }

  if (filters.hotel_type) {
    query.hotel_type = filters.hotel_type;
  }

  if (filters.star_rating) {
    query.star_rating = filters.star_rating;
  }

  if (filters.amenity_ids.length > 0) {
    query.amenity_ids = [...filters.amenity_ids];
  }

  return query;
};

export default function AdminHotelPage() {
  const t = useTranslations("admin_hotel_list");
  const tType = useTranslations("hotel_type");
  const tc = useTranslations("common");
  const router = useRouter();

  // UI state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Filter state
  const [filter, setFilter] = useState<AdminHotelFilterState>(
    createEmptyFilters
  );

  // Query state
  const [query, setQuery] = useState<HotelAdminQuery>(() =>
    buildQuery({ page: 1, limit: 10, filters: createEmptyFilters() })
  );

  // Moderation action state
  const [actionTarget, setActionTarget] =
    useState<AdminHotelActionTarget | null>(null);

  const { useAmenityList } = useAmenity();
  const { data: amenityData } = useAmenityList(AMENITY_OPTIONS_QUERY);

  const { data, isLoading, isFetching, isError, refetch } =
    useAdminHotels(query);

  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  const amenityOptions = useMemo(
    () =>
      (amenityData?.data?.items ?? []).map((amenity) => ({
        value: amenity.id,
        label: amenity.name_en,
      })),
    [amenityData]
  );

  const columns = useMemo(
    () =>
      getAdminHotelColumns({
        t: tc,
        tList: t,
        tType,
        onView: (hotel) => router.push(`${ADMIN_HOTELS_URI}/${hotel.id}`),
        onAction: (hotel: HotelAdminItem, action: AdminHotelAction) =>
          setActionTarget({ id: hotel.id, name: hotel.name, action }),
      }),
    [t, tc, tType, router]
  );

  const handleSearch = () => {
    setPage(1);

    setQuery(buildQuery({ page: 1, limit, filters: filter }));
  };

  const handleClearFilters = () => {
    const emptyFilters = createEmptyFilters();

    setFilter(emptyFilters);
    setPage(1);

    setQuery(buildQuery({ page: 1, limit, filters: emptyFilters }));
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);

    setQuery((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);

    setQuery((prev) => ({
      ...prev,
      page: 1,
      limit: newLimit,
    }));
  };

  const handleAmenityToggle = (amenityId: string, checked: boolean) => {
    setFilter((prev) => ({
      ...prev,
      amenity_ids: checked
        ? [...prev.amenity_ids, amenityId]
        : prev.amenity_ids.filter((id) => id !== amenityId),
    }));
  };

  const hasFilter =
    filter.keyword.trim() !== "" ||
    filter.city.trim() !== "" ||
    filter.district.trim() !== "" ||
    filter.hotel_type !== "" ||
    filter.star_rating !== "" ||
    filter.amenity_ids.length > 0;

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
          {t("title")}
        </h1>

        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("description")}
        </p>
      </div>

      {/* Filter section */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Keyword */}
          <div className="relative min-w-0 sm:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.keyword}
              onChange={(event) =>
                setFilter((prev) => ({
                  ...prev,
                  keyword: event.target.value,
                }))
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSearch();
              }}
              placeholder={t("search_placeholder")}
              className="pl-9"
            />
          </div>

          {/* City */}
          <Input
            value={filter.city}
            onChange={(event) =>
              setFilter((prev) => ({ ...prev, city: event.target.value }))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSearch();
            }}
            placeholder={t("filter_city")}
            aria-label={t("filter_city")}
          />

          {/* District */}
          <Input
            value={filter.district}
            onChange={(event) =>
              setFilter((prev) => ({ ...prev, district: event.target.value }))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSearch();
            }}
            placeholder={t("filter_district")}
            aria-label={t("filter_district")}
          />

          {/* Hotel type */}
          <Select
            value={filter.hotel_type || ALL_VALUE}
            onValueChange={(value) =>
              setFilter((prev) => ({
                ...prev,
                hotel_type: value === ALL_VALUE ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("filter_type")}
            >
              <SelectValue placeholder={t("filter_type")} />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value={ALL_VALUE}>{t("all_types")}</SelectItem>

              {HOTEL_TYPE_VALUES.map((type) => (
                <SelectItem key={type} value={type}>
                  {tType(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Star rating */}
          <Select
            value={filter.star_rating || ALL_VALUE}
            onValueChange={(value) =>
              setFilter((prev) => ({
                ...prev,
                star_rating: value === ALL_VALUE ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("filter_star_rating")}
            >
              <SelectValue placeholder={t("filter_star_rating")} />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value={ALL_VALUE}>{t("all_star_ratings")}</SelectItem>

              {HOTEL_STAR_RATING_VALUES.map((rating) => (
                <SelectItem key={rating} value={rating}>
                  {t("star_option", { count: rating })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Amenities */}
          <fieldset className="sm:col-span-2 lg:col-span-4">
            <legend className="mb-2 text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {t("filter_amenities")}
            </legend>

            {amenityOptions.length === 0 ? (
              <p className="text-sm text-[#595959] dark:text-gray-400">
                {t("no_amenities")}
              </p>
            ) : (
              <div className="grid max-h-36 grid-cols-1 gap-2 overflow-y-auto rounded-[3px] border border-[#e7e7e7] p-3 sm:grid-cols-2 lg:grid-cols-3 dark:border-white/10">
                {amenityOptions.map((amenity) => {
                  const checked = filter.amenity_ids.includes(amenity.value);

                  return (
                    <label
                      key={amenity.value}
                      className="flex cursor-pointer items-center gap-2 text-sm text-[#1a1a1a] dark:text-gray-100"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(value) =>
                          handleAmenityToggle(amenity.value, !!value)
                        }
                      />

                      <span className="truncate">{amenity.label}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </fieldset>
        </div>

        {/* Actions */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            onClick={handleSearch}
            className="h-11 rounded-[3px] bg-[#0071c2] px-5 text-white hover:bg-[#005999]"
          >
            <Search className="mr-2 h-4 w-4" />
            {tc("filters.search")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleClearFilters}
            disabled={!hasFilter}
            className="h-11 rounded-[3px] border-[#0071c2] px-4 text-[#0071c2] hover:bg-[#ebf3ff] disabled:opacity-40"
          >
            <X className="mr-2 h-4 w-4" />
            {tc("filters.clear")}
          </Button>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      )}

      {/* Data table */}
      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<HotelAdminItem>
          columns={columns}
          data={rows}
          page={page}
          limit={limit}
          total={total}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          loading={isLoading || isFetching}
          allowAdd={false}
          allowDelete={false}
        />
      </div>

      {/* Moderation dialogs */}
      <AdminHotelActionDialogs
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </div>
  );
}
