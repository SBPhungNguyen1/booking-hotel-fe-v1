"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/table/DataTable";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import useAmenity from "@/features/amenities/hooks/use-amenity";
import { AmenityQuery } from "@/features/amenities/types/amenity.type";

import useHotel from "../hooks/use-hotel";
import {
  HotelPartnerQuery,
  type HotelPartnerItem,
  type HotelStatus,
  type HotelType,
} from "../types/hotel.type";
import {
  HOTEL_SORT_BY_OPTIONS,
  HOTEL_SORT_ORDER_OPTIONS,
  HOTEL_STAR_RATING_VALUES,
  HOTEL_STATUS_VALUES,
  HOTEL_TYPE_VALUES,
} from "../utils/hotel-options";
import { getHotelColumns } from "./columns";
import HotelConfirmDialog from "./HotelConfirmDialog";

const MY_HOTELS_URI = "/partner/hotels";

const ALL_VALUE = "all";

const AMENITY_OPTIONS_QUERY: AmenityQuery = (() => {
  const query = new AmenityQuery();
  query.page = 1;
  query.limit = 100;
  query.sort_by = "name_en";
  query.sort_order = "ASC";

  return query;
})();

interface HotelFilterState {
  keyword: string;
  city: string;
  district: string;
  hotel_type: string;
  star_rating: string;
  status: string;
  amenity_id: string;
}

const EMPTY_FILTERS: HotelFilterState = {
  keyword: "",
  city: "",
  district: "",
  hotel_type: "",
  star_rating: "",
  status: "",
  amenity_id: "",
};

const buildQuery = ({
  page,
  limit,
  sortBy,
  sortOrder,
  filters,
}: {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: string;
  filters: HotelFilterState;
}): HotelPartnerQuery => {
  const query = new HotelPartnerQuery();

  query.page = page;
  query.limit = limit;
  query.sort_by = sortBy;
  query.sort_order = sortOrder;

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
    query.hotel_type = filters.hotel_type as HotelType;
  }

  if (filters.star_rating) {
    query.star_rating = filters.star_rating;
  }

  if (filters.status) {
    query.status = filters.status as HotelStatus;
  }

  if (filters.amenity_id) {
    query.amenity_ids = [filters.amenity_id];
  }

  return query;
};

export default function HotelPartnerPage() {
  const t = useTranslations("hotel_list");
  const tc = useTranslations("common");
  const tType = useTranslations("hotel_type");
  const tStatus = useTranslations("hotel_status");
  const tWorkflow = useTranslations("hotel_workflow");
  const router = useRouter();

  const {
    useHotelPartnerList,
    useHotelPartnerDelete,
    useHotelPartnerDeleteMany,
    useHotelPartnerSubmit,
    useHotelPartnerCancelSubmission,
  } = useHotel();

  const { useAmenityList } = useAmenity();
  const { data: amenityData } = useAmenityList(AMENITY_OPTIONS_QUERY);

  // UI state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Sort state
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("DESC");

  // Filter state
  const [filter, setFilter] = useState<HotelFilterState>(EMPTY_FILTERS);

  // Query state
  const [query, setQuery] = useState<HotelPartnerQuery>(() =>
    buildQuery({
      page: 1,
      limit: 10,
      sortBy: "created_at",
      sortOrder: "DESC",
      filters: EMPTY_FILTERS,
    })
  );

  // Delete / workflow state
  const [deleteTarget, setDeleteTarget] = useState<HotelPartnerItem | null>(
    null
  );
  const [bulkDeleteIds, setBulkDeleteIds] = useState<string[]>([]);
  const [submitTarget, setSubmitTarget] = useState<HotelPartnerItem | null>(
    null
  );
  const [cancelTarget, setCancelTarget] = useState<HotelPartnerItem | null>(
    null
  );

  // Remounts the table after a bulk delete so the row selection is cleared.
  const [tableKey, setTableKey] = useState(0);

  // API
  const { data, isLoading, isFetching, isError, refetch } =
    useHotelPartnerList(query);

  const { mutateAsync: deleteHotel, isPending: isDeleting } =
    useHotelPartnerDelete();

  const { mutateAsync: deleteHotels, isPending: isDeletingMany } =
    useHotelPartnerDeleteMany();

  const {
    mutateAsync: submitHotel,
    isPending: isSubmitting,
  } = useHotelPartnerSubmit();

  const {
    mutateAsync: cancelSubmission,
    isPending: isCancelling,
  } = useHotelPartnerCancelSubmission();

  // Response mapping
  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  const amenityItems = useMemo(
    () => [
      { value: ALL_VALUE, label: t("all_amenities") },
      ...(amenityData?.data?.items ?? []).map((amenity) => ({
        value: amenity.id,
        label: amenity.name_en,
      })),
    ],
    [amenityData, t]
  );

  const columns = useMemo(
    () =>
      getHotelColumns({
        t: tc,
        tList: t,
        tType,
        onView: (hotel) => router.push(`${MY_HOTELS_URI}/${hotel.id}`),
        onEdit: (hotel) => router.push(`${MY_HOTELS_URI}/${hotel.id}/edit`),
        onDelete: setDeleteTarget,
        onSubmit: setSubmitTarget,
        onCancelSubmission: setCancelTarget,
      }),
    [t, tc, tType, router]
  );

  // Search
  const handleSearch = () => {
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        sortBy,
        sortOrder,
        filters: filter,
      })
    );
  };

  const handleSortByChange = (value: string | null) => {
    const nextSortBy = value ?? "created_at";

    setSortBy(nextSortBy);
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        sortBy: nextSortBy,
        sortOrder,
        filters: filter,
      })
    );
  };

  const handleSortOrderChange = (value: string | null) => {
    const nextSortOrder = value === "ASC" ? "ASC" : "DESC";

    setSortOrder(nextSortOrder);
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        sortBy,
        sortOrder: nextSortOrder,
        filters: filter,
      })
    );
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilter(EMPTY_FILTERS);
    setSortBy("created_at");
    setSortOrder("DESC");
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        sortBy: "created_at",
        sortOrder: "DESC",
        filters: EMPTY_FILTERS,
      })
    );
  };

  // Pagination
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

  // Delete one hotel
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    await deleteHotel(deleteTarget.id);

    toast.add({
      type: "success",
      description: t("delete_success"),
      priority: "high",
    });

    setDeleteTarget(null);
  };

  // Delete multiple hotels, reporting partial failures honestly.
  const confirmBulkDelete = async () => {
    if (bulkDeleteIds.length === 0) return;

    const result = await deleteHotels(bulkDeleteIds);

    if (result.failedIds.length === 0) {
      toast.add({
        type: "success",
        description: t("bulk_delete_success", {
          count: result.succeededIds.length,
        }),
        priority: "high",
      });
    } else {
      toast.add({
        type: "error",
        description: t("bulk_delete_partial", {
          success: result.succeededIds.length,
          failed: result.failedIds.length,
        }),
        priority: "high",
      });
    }

    setBulkDeleteIds([]);
    setTableKey((prev) => prev + 1);
  };

  const confirmSubmit = async () => {
    if (!submitTarget) return;

    await submitHotel(submitTarget.id);

    toast.add({
      type: "success",
      description: tWorkflow("submit_success"),
      priority: "high",
    });

    setSubmitTarget(null);
  };

  const confirmCancelSubmission = async () => {
    if (!cancelTarget) return;

    await cancelSubmission(cancelTarget.id);

    toast.add({
      type: "success",
      description: tWorkflow("cancel_success"),
      priority: "high",
    });

    setCancelTarget(null);
  };

  const hasFilter =
    filter.keyword.trim() !== "" ||
    filter.city.trim() !== "" ||
    filter.district.trim() !== "" ||
    filter.hotel_type !== "" ||
    filter.star_rating !== "" ||
    filter.status !== "" ||
    filter.amenity_id !== "";

  const hasActiveSearch =
    hasFilter || sortBy !== "created_at" || sortOrder !== "DESC";

  const sortByLabelKey = HOTEL_SORT_BY_OPTIONS.find(
    (option) => option.value === sortBy
  )?.labelKey;

  const sortOrderLabelKey = HOTEL_SORT_ORDER_OPTIONS.find(
    (option) => option.value === sortOrder
  )?.labelKey;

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

          {/* Status */}
          <Select
            value={filter.status || ALL_VALUE}
            onValueChange={(value) =>
              setFilter((prev) => ({
                ...prev,
                status: value === ALL_VALUE ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("filter_status")}
            >
              <SelectValue placeholder={t("filter_status")} />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value={ALL_VALUE}>{t("all_statuses")}</SelectItem>

              {HOTEL_STATUS_VALUES.map((status) => (
                <SelectItem key={status} value={status}>
                  {tStatus(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Amenity */}
          <Select
            value={filter.amenity_id || ALL_VALUE}
            onValueChange={(value) =>
              setFilter((prev) => ({
                ...prev,
                amenity_id: value === ALL_VALUE ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("filter_amenity")}
            >
              <SelectValue placeholder={t("filter_amenity")} />
            </SelectTrigger>

            <SelectContent>
              {amenityItems.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort by */}
          <Select value={sortBy} onValueChange={handleSortByChange}>
            <SelectTrigger className="h-11 w-full" aria-label={t("sort_by")}>
              <SelectValue placeholder={t("sort_by")}>
                {sortByLabelKey ? t(sortByLabelKey) : null}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {HOTEL_SORT_BY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort order */}
          <Select value={sortOrder} onValueChange={handleSortOrderChange}>
            <SelectTrigger className="h-11 w-full" aria-label={t("sort_order")}>
              <SelectValue placeholder={t("sort_order")}>
                {sortOrderLabelKey ? t(sortOrderLabelKey) : null}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {HOTEL_SORT_ORDER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
            disabled={!hasActiveSearch}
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
        <DataTable<HotelPartnerItem>
          key={tableKey}
          columns={columns}
          data={rows}
          uri={MY_HOTELS_URI}
          handleDeleteMany={(ids) => setBulkDeleteIds(ids.map(String))}
          page={page}
          limit={limit}
          total={total}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          loading={isLoading || isFetching}
          allowAdd
          allowDelete
        />
      </div>

      {/* Single delete confirmation */}
      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("delete_title")}
        description={
          deleteTarget
            ? t("delete_description", { name: deleteTarget.name })
            : t("delete_description", { name: "" })
        }
      />

      {/* Bulk delete confirmation */}
      <DeleteConfirmAlert
        open={bulkDeleteIds.length > 0}
        onOpenChange={(open) => {
          if (!open) setBulkDeleteIds([]);
        }}
        onConfirm={confirmBulkDelete}
        isLoading={isDeletingMany}
        title={t("bulk_delete_title")}
        description={t("bulk_delete_description", {
          count: bulkDeleteIds.length,
        })}
      />

      {/* Submit for approval */}
      <HotelConfirmDialog
        open={!!submitTarget}
        onOpenChange={(open) => {
          if (!open) setSubmitTarget(null);
        }}
        onConfirm={confirmSubmit}
        isLoading={isSubmitting}
        title={tWorkflow("submit_title")}
        description={tWorkflow("submit_description", {
          name: submitTarget?.name ?? "",
        })}
        confirmLabel={tWorkflow("submit_confirm")}
      />

      {/* Cancel submission */}
      <HotelConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        onConfirm={confirmCancelSubmission}
        isLoading={isCancelling}
        title={tWorkflow("cancel_title")}
        description={tWorkflow("cancel_description", {
          name: cancelTarget?.name ?? "",
        })}
        confirmLabel={tWorkflow("cancel_confirm")}
      />
    </div>
  );
}
