"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  CalendarDays,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

import useAmenity from "@/features/amenities/hooks/use-amenity";
import { AmenityQuery } from "@/features/amenities/types/amenity.type";
import { useLangStore } from "@/stores/use-lang-store";

import usePublicHotel from "../hooks/use-public-hotel";
import HotelSearchBar from "./HotelSearchBar";
import PublicHotelCard from "./PublicHotelCard";
import PublicHotelEmptyState from "./PublicHotelEmptyState";
import PublicHotelFilters from "./PublicHotelFilters";
import PublicHotelListSkeleton from "./PublicHotelListSkeleton";
import PublicHotelPagination from "./PublicHotelPagination";
import PublicHotelSort from "./PublicHotelSort";
import {
  buildPublicHotelListQuery,
  buildPublicHotelSearchQuery,
  hasActivePublicHotelFilters,
  isPublicHotelSearchMode,
  parsePublicHotelState,
  serializePublicHotelState,
  type PublicHotelSearchState,
} from "../utils/public-hotel-query";
import { formatDisplayDate, getLocalizedName } from "../utils/public-hotel-options";

const AMENITY_OPTIONS_QUERY: AmenityQuery = (() => {
  const query = new AmenityQuery();
  query.page = 1;
  query.limit = 100;
  query.sort_by = "name_en";
  query.sort_order = "ASC";
  return query;
})();

export default function PublicHotelListPage() {
  const t = useTranslations("public_hotel");
  const tc = useTranslations("common");
  const tType = useTranslations("hotel_type");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const language = useLangStore((store) => store.language);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const searchParamsString = searchParams.toString();

  const state = useMemo(
    () => parsePublicHotelState(new URLSearchParams(searchParamsString)),
    [searchParamsString]
  );

  const isSearchMode = isPublicHotelSearchMode(state);
  const listQuery = useMemo(() => buildPublicHotelListQuery(state), [state]);
  const searchQuery = useMemo(
    () => buildPublicHotelSearchQuery(state),
    [state]
  );

  const { usePublicHotelList, usePublicHotelSearch } = usePublicHotel();

  const listResult = usePublicHotelList(listQuery, {
    enabled: !isSearchMode,
  });
  const searchResult = usePublicHotelSearch(searchQuery, {
    enabled: isSearchMode,
  });

  const activeResult = isSearchMode ? searchResult : listResult;
  const { data, isLoading, isFetching, isError, refetch } = activeResult;

  const { useAmenityList } = useAmenity();
  const {
    data: amenityData,
    isLoading: amenitiesLoading,
    isError: amenitiesError,
  } = useAmenityList(AMENITY_OPTIONS_QUERY);

  const amenityOptions = amenityData?.data?.items ?? [];

  const items = data?.data?.items ?? [];
  const meta = data?.data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.total_pages ?? 1;
  const currentPage = meta?.page ?? state.page;

  const updateState = (overrides: Partial<PublicHotelSearchState>) => {
    const params = serializePublicHotelState(state, overrides);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const clearAll = () => {
    router.push(pathname, { scroll: false });
  };

  const clearSidebarFilters = () => {
    updateState({
      city: "",
      district: "",
      hotel_type: "",
      star_rating: "",
      amenity_ids: [],
      min_price: undefined,
      max_price: undefined,
      page: 1,
    });
  };

  const handlePageChange = (page: number) => {
    updateState({ page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilterCount =
    (state.city ? 1 : 0) +
    (state.district ? 1 : 0) +
    (state.hotel_type ? 1 : 0) +
    (state.star_rating ? 1 : 0) +
    state.amenity_ids.length +
    (state.min_price !== undefined ? 1 : 0) +
    (state.max_price !== undefined ? 1 : 0);

  // Forward only the stay search (dates/guests) to hotel detail pages.
  const detailQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (state.check_in_date) params.set("check_in_date", state.check_in_date);
    if (state.check_out_date)
      params.set("check_out_date", state.check_out_date);
    if (state.adults !== undefined) params.set("adults", String(state.adults));
    if (state.children !== undefined)
      params.set("children", String(state.children));
    if (state.rooms !== undefined) params.set("rooms", String(state.rooms));
    return params.toString();
  }, [state]);

  const filtersKey = serializePublicHotelState(state).toString();

  const filterPanel = (idPrefix: string) => (
    <PublicHotelFilters
      // Remount when the URL changes (back/forward, clear) so the local
      // text inputs always reflect the active URL state.
      key={`${idPrefix}-${filtersKey}`}
      idPrefix={idPrefix}
      state={state}
      onUpdate={updateState}
      onClear={clearSidebarFilters}
      amenityOptions={amenityOptions}
      amenitiesLoading={amenitiesLoading}
      amenitiesError={amenitiesError}
    />
  );

  const heading = state.city.trim() || state.keyword.trim() || t("title");
  const hasActiveSearch = hasActivePublicHotelFilters(state);

  const removableChips: { key: string; label: string; onRemove: () => void }[] = [
    ...(state.keyword.trim()
      ? [
          {
            key: "keyword",
            label: state.keyword.trim(),
            onRemove: () => updateState({ keyword: "", page: 1 }),
          },
        ]
      : []),
    ...(state.city.trim()
      ? [
          {
            key: "city",
            label: state.city.trim(),
            onRemove: () => updateState({ city: "", page: 1 }),
          },
        ]
      : []),
    ...(state.district.trim()
      ? [
          {
            key: "district",
            label: state.district.trim(),
            onRemove: () => updateState({ district: "", page: 1 }),
          },
        ]
      : []),
    ...(state.hotel_type
      ? [
          {
            key: "hotel_type",
            label: tType(state.hotel_type),
            onRemove: () => updateState({ hotel_type: "", page: 1 }),
          },
        ]
      : []),
    ...(state.star_rating
      ? [
          {
            key: "star_rating",
            label: t("star_option", { count: state.star_rating }),
            onRemove: () => updateState({ star_rating: "", page: 1 }),
          },
        ]
      : []),
    ...state.amenity_ids.map((id) => {
      const amenity = amenityOptions.find((option) => option.id === id);
      return {
        key: `amenity-${id}`,
        label: amenity ? getLocalizedName(amenity, language) : id,
        onRemove: () =>
          updateState({
            amenity_ids: state.amenity_ids.filter((value) => value !== id),
            page: 1,
          }),
      };
    }),
    ...(state.check_in_date || state.check_out_date
      ? [
          {
            key: "dates",
            label: [state.check_in_date, state.check_out_date]
              .filter(Boolean)
              .map((value) => formatDisplayDate(value as string))
              .join(" → "),
            onRemove: () =>
              updateState({
                check_in_date: undefined,
                check_out_date: undefined,
                page: 1,
              }),
          },
        ]
      : []),
    ...(state.min_price !== undefined || state.max_price !== undefined
      ? [
          {
            key: "price",
            label: `${state.min_price ?? "—"} – ${state.max_price ?? "—"}`,
            onRemove: () =>
              updateState({ min_price: undefined, max_price: undefined, page: 1 }),
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-full">
      {/* Search hero */}
      <section className="bg-[#003580]">
        <div className="mx-auto w-full max-w-6xl px-4 pb-6 pt-6 sm:pt-8">
          <h1 className="truncate text-2xl font-bold text-white sm:text-3xl">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-white/80">{t("subtitle")}</p>

          <div className="mt-5">
            <HotelSearchBar
              key={[
                state.keyword,
                state.check_in_date ?? "",
                state.check_out_date ?? "",
                state.adults ?? "",
                state.children ?? "",
                state.rooms ?? "",
              ].join("|")}
              keyword={state.keyword}
              checkInDate={state.check_in_date}
              checkOutDate={state.check_out_date}
              adults={state.adults}
              childGuests={state.children}
              rooms={state.rooms}
            />
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="bg-[#f2f2f2] dark:bg-[#14181f]">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Desktop filter sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
              {filterPanel("public-hotel-filters-desktop")}
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-2">
                {/* Mobile filter trigger */}
                <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                  <SheetTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-2 bg-white lg:hidden dark:bg-[#252b36]"
                      />
                    }
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    {t("open_filters")}
                    {activeFilterCount > 0 && (
                      <Badge className="rounded-full bg-[#0071c2] px-1.5 text-white hover:bg-[#0071c2]">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </SheetTrigger>

                  <SheetContent side="left" className="w-[86vw] max-w-xs overflow-y-auto p-4">
                    <SheetHeader className="px-0">
                      <SheetTitle>{t("filters_title")}</SheetTitle>
                      <SheetDescription>{t("subtitle")}</SheetDescription>
                    </SheetHeader>

                    {filterPanel("public-hotel-filters-mobile")}

                    <Button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      className="mt-4 w-full"
                    >
                      {t("done")}
                    </Button>
                  </SheetContent>
                </Sheet>

                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold text-[#003580] dark:text-white">
                    {isLoading ? (
                      <Skeleton className="h-6 w-48" />
                    ) : (
                      t("results_count", { count: total })
                    )}
                  </h2>

                  {!isLoading && total > 0 && (
                    <p className="flex items-center gap-1.5 text-xs text-[#595959] dark:text-gray-400">
                      {isFetching && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {t("results_showing", { count: items.length, total })}
                    </p>
                  )}
                </div>
              </div>

              <PublicHotelSort
                sortBy={state.sort_by}
                sortOrder={state.sort_order}
                onChange={({ sortBy, sortOrder }) =>
                  updateState({ sort_by: sortBy, sort_order: sortOrder, page: 1 })
                }
              />
            </div>

            {/* Active filter chips */}
            {hasActiveSearch && removableChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {state.check_in_date && (
                  <CalendarDays className="h-4 w-4 text-[#595959] dark:text-gray-400" />
                )}

                {removableChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#b8d2f0] bg-white px-2.5 py-1 text-xs font-medium text-[#003580] shadow-sm transition-colors hover:border-[#0071c2] hover:bg-[#f0f6ff] dark:border-white/15 dark:bg-[#1c1f26] dark:text-[#6bb9f0]"
                    aria-label={chip.label}
                  >
                    <span className="max-w-44 truncate">{chip.label}</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                ))}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="h-7 text-xs text-[#0071c2] hover:bg-[#f0f6ff] hover:text-[#003580]"
                >
                  {t("clear_search")}
                </Button>
              </div>
            )}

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
                  className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  {tc("actions.retry")}
                </Button>
              </div>
            )}

            {/* Loading / empty / results */}
            {isLoading ? (
              <PublicHotelListSkeleton />
            ) : !isError && items.length === 0 ? (
              <PublicHotelEmptyState onClear={clearAll} />
            ) : (
              <>
                <div
                  className={`space-y-4 ${isFetching ? "opacity-70" : ""}`}
                  aria-busy={isFetching}
                >
                  {items.map((hotel) => (
                    <PublicHotelCard
                      key={hotel.id}
                      hotel={hotel}
                      detailQuery={detailQuery || undefined}
                    />
                  ))}
                </div>

                <div className="pt-2">
                  <PublicHotelPagination
                    page={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    disabled={isFetching}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
