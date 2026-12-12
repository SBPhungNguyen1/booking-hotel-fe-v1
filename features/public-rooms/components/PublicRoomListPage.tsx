"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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

import usePublicHotel from "@/features/public-hotels/hooks/use-public-hotel";
import {
  buildPublicStayQuery,
  parsePublicHotelState,
} from "@/features/public-hotels/utils/public-hotel-query";

import usePublicRoom from "../hooks/use-public-room";
import {
  appendPreservedPublicRoomParams,
  buildPublicRoomListQuery,
  hasActivePublicRoomFilters,
  parsePublicRoomState,
  serializePublicRoomState,
  type PublicRoomSearchState,
} from "../utils/public-room-query";
import PublicRoomEmptyState from "./PublicRoomEmptyState";
import PublicRoomFilter from "./PublicRoomFilter";
import PublicRoomList from "./PublicRoomList";
import PublicRoomListSkeleton from "./PublicRoomListSkeleton";
import PublicRoomPagination from "./PublicRoomPagination";

export default function PublicRoomListPage() {
  const t = useTranslations("public_room");
  const tHotel = useTranslations("public_hotel");
  const tc = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeParams = useParams<{ slug: string }>();

  const hotelSlug = routeParams.slug ?? "";
  const searchParamsString = searchParams.toString();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const state = useMemo(
    () => parsePublicRoomState(new URLSearchParams(searchParamsString)),
    [searchParamsString]
  );

  const hotelStayState = useMemo(
    () => parsePublicHotelState(new URLSearchParams(searchParamsString)),
    [searchParamsString]
  );

  const stayQuery = buildPublicStayQuery(hotelStayState);
  const hotelHref = stayQuery
    ? `/hotels/${hotelSlug}?${stayQuery}`
    : `/hotels/${hotelSlug}`;

  const roomQuery = useMemo(() => buildPublicRoomListQuery(state), [state]);

  const { usePublicHotelDetail } = usePublicHotel();
  const {
    data: hotelResponse,
    isLoading: hotelLoading,
    isError: hotelError,
    refetch: refetchHotel,
  } = usePublicHotelDetail(hotelSlug, { include: "images" });

  const hotel = hotelResponse?.data;

  const { usePublicRoomList } = usePublicRoom();
  const {
    data: roomResponse,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = usePublicRoomList(hotel?.id ?? "", roomQuery);

  const items = roomResponse?.data?.items ?? [];
  const meta = roomResponse?.data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.total_pages ?? 1;
  const currentPage = meta?.page ?? state.page;
  const hasActiveFilters = hasActivePublicRoomFilters(state);

  const updateUrl = (roomParams: URLSearchParams) => {
    const next = appendPreservedPublicRoomParams(
      roomParams,
      new URLSearchParams(searchParamsString)
    );
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const updateFilters = (overrides: Partial<PublicRoomSearchState>) => {
    updateUrl(serializePublicRoomState(state, { ...overrides, page: 1 }));
  };

  const clearFilters = () => {
    updateUrl(new URLSearchParams());
  };

  const handlePageChange = (page: number) => {
    updateUrl(serializePublicRoomState(state, { page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filtersKey = serializePublicRoomState(state).toString();

  const filterPanel = (idPrefix: string) => (
    <PublicRoomFilter
      key={`${idPrefix}-${filtersKey}`}
      idPrefix={idPrefix}
      state={state}
      onUpdate={updateFilters}
      onClear={clearFilters}
    />
  );

  const activeChips: {
    key: string;
    label: string;
    onRemove: () => void;
  }[] = [
    ...(state.keyword.trim()
      ? [
          {
            key: "keyword",
            label: state.keyword.trim(),
            onRemove: () => updateFilters({ keyword: "" }),
          },
        ]
      : []),
    ...(state.max_adults !== undefined
      ? [
          {
            key: "max_adults",
            label: t("adults_option", { count: state.max_adults }),
            onRemove: () => updateFilters({ max_adults: undefined }),
          },
        ]
      : []),
    ...(state.max_children !== undefined
      ? [
          {
            key: "max_children",
            label: t("children_option", { count: state.max_children }),
            onRemove: () => updateFilters({ max_children: undefined }),
          },
        ]
      : []),
    ...(state.bed_type.trim()
      ? [
          {
            key: "bed_type",
            label: state.bed_type.trim(),
            onRemove: () => updateFilters({ bed_type: "" }),
          },
        ]
      : []),
  ];

  if (hotelLoading) {
    return <PublicRoomListPageSkeleton />;
  }

  if (hotelError || !hotel) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="text-sm font-medium text-[#a80d18] dark:text-red-300">
            {hotelError ? t("hotel_load_error") : t("hotel_not_found")}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {hotelError && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void refetchHotel()}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            )}

            <Button
              nativeButton={false}
              render={<Link href="/hotels" />}
              variant="outline"
              className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("back_to_hotels")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#f2f2f2] dark:bg-[#14181f]">
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                render={<Link href="/hotels" />}
                className="text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
              >
                {tHotel("nav_hotels")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                render={<Link href={hotelHref} />}
                className="max-w-56 truncate text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
              >
                {hotel.name}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#595959] dark:text-gray-400">
                {t("rooms_title")}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-4 flex items-start gap-3">
          <Button
            nativeButton={false}
            render={<Link href={hotelHref} />}
            variant="outline"
            size="icon"
            aria-label={t("back_to_hotel")}
            title={t("back_to_hotel")}
            className="shrink-0 bg-white dark:bg-[#252b36]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-[#003580] dark:text-white sm:text-3xl">
              {t("rooms_at", { name: hotel.name })}
            </h1>
            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("rooms_subtitle")}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
              {filterPanel("public-room-filters-desktop")}
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-2">
                <Sheet
                  open={mobileFiltersOpen}
                  onOpenChange={setMobileFiltersOpen}
                >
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
                    {hasActiveFilters && (
                      <Badge className="rounded-full bg-[#0071c2] px-1.5 text-white hover:bg-[#0071c2]">
                        {activeChips.length}
                      </Badge>
                    )}
                  </SheetTrigger>

                  <SheetContent
                    side="left"
                    className="w-[86vw] max-w-xs overflow-y-auto p-4"
                  >
                    <SheetHeader className="px-0">
                      <SheetTitle>{t("filters_title")}</SheetTitle>
                      <SheetDescription>{t("rooms_subtitle")}</SheetDescription>
                    </SheetHeader>

                    {filterPanel("public-room-filters-mobile")}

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
                      <Skeleton className="h-6 w-40" />
                    ) : (
                      t("results_count", { count: total })
                    )}
                  </h2>

                  {!isLoading && total > 0 && (
                    <p className="flex items-center gap-1.5 text-xs text-[#595959] dark:text-gray-400">
                      {isFetching && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      {t("results_showing", {
                        count: items.length,
                        total,
                      })}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {hasActiveFilters && activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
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
                  onClick={clearFilters}
                  className="h-7 text-xs text-[#0071c2] hover:bg-[#f0f6ff] hover:text-[#003580]"
                >
                  {t("clear_search")}
                </Button>
              </div>
            )}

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

            {isLoading ? (
              <PublicRoomListSkeleton />
            ) : !isError && items.length === 0 ? (
              <PublicRoomEmptyState
                hasFilters={hasActiveFilters}
                onClear={clearFilters}
              />
            ) : (
              <>
                <div
                  className={isFetching ? "opacity-70" : ""}
                  aria-busy={isFetching}
                >
                  <PublicRoomList
                    rooms={items}
                    hotelSlug={hotelSlug}
                    detailQuery={searchParamsString || undefined}
                  />
                </div>

                <div className="pt-2">
                  <PublicRoomPagination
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
      </div>
    </div>
  );
}

function PublicRoomListPageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <Skeleton className="h-4 w-56" />
      <div className="mt-4 flex items-start gap-3">
        <Skeleton className="h-11 w-11 shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Skeleton className="hidden h-96 w-full lg:block" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-full max-w-sm" />
          <PublicRoomListSkeleton />
        </div>
      </div>
    </div>
  );
}
