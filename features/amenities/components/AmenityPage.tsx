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

import useCategory from "@/features/categories/hooks/use-category";
import type { CategoryItem } from "@/features/categories/types/category.type";

import useAmenity from "../hooks/use-amenity";
import { AmenityQuery, type AmenityItem } from "../types/amenity.type";
import { AMENITY_CATEGORY_OPTIONS_QUERY } from "../utils/amenity-options-query";
import { getAmenityColumns } from "./columns";

const AMENITIES_URI = "/admin/amenities";

const ALL_CATEGORIES = "all";

type AmenitySortOrder = "ASC" | "DESC";

const DEFAULT_SORT_BY = "created_at";
const DEFAULT_SORT_ORDER: AmenitySortOrder = "DESC";

const SORT_BY_OPTIONS = [
  { value: "name_en", labelKey: "amenity_list.sort_name_en" },
  { value: "name_vi", labelKey: "amenity_list.sort_name_vi" },
  { value: "created_at", labelKey: "amenity_list.sort_created_at" },
];

const SORT_ORDER_OPTIONS: {
  value: AmenitySortOrder;
  labelKey: string;
}[] = [
  { value: "ASC", labelKey: "amenity_list.sort_asc" },
  { value: "DESC", labelKey: "amenity_list.sort_desc" },
];

const buildQuery = ({
  page,
  limit,
  search,
  categoryId,
  sortBy,
  sortOrder,
}: {
  page: number;
  limit: number;
  search: string;
  categoryId: string;
  sortBy: string;
  sortOrder: AmenitySortOrder;
}): AmenityQuery => {
  const query = new AmenityQuery();

  query.page = page;
  query.limit = limit;
  query.sort_by = sortBy;
  query.sort_order = sortOrder;

  if (search.trim()) {
    query.search = search.trim();
  }

  if (categoryId) {
    query.category_id = categoryId;
  }

  return query;
};

export default function AmenityPage() {
  const t = useTranslations("index");
  const router = useRouter();

  const { useAmenityList, useAmenityDelete } = useAmenity();
  const { useCategoryList } = useCategory();

  // UI state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Filter state
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");

  // Sort state
  const [sortBy, setSortBy] = useState(DEFAULT_SORT_BY);
  const [sortOrder, setSortOrder] =
    useState<AmenitySortOrder>(DEFAULT_SORT_ORDER);

  // Query state
  const [query, setQuery] = useState<AmenityQuery>(() =>
    buildQuery({
      page: 1,
      limit: 10,
      search: "",
      categoryId: "",
      sortBy: DEFAULT_SORT_BY,
      sortOrder: DEFAULT_SORT_ORDER,
    })
  );

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<AmenityItem | null>(null);

  // API
  const { data, isLoading, isFetching, isError, refetch } =
    useAmenityList(query);

  const {
    data: categoryData,
    isLoading: isLoadingCategories,
    isError: isCategoryError,
  } = useCategoryList(AMENITY_CATEGORY_OPTIONS_QUERY);

  const { mutateAsync: deleteAmenity, isPending: isDeleting } =
    useAmenityDelete();

  // Response mapping
  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  const categoryItems = useMemo(
    () => [
      { value: ALL_CATEGORIES, label: t("amenity_list.all_categories") },
      ...(categoryData?.data?.items ?? []).map((category: CategoryItem) => ({
        value: category.id,
        label: category.name_en,
      })),
    ],
    [categoryData, t]
  );

  // Table columns
  const columns = useMemo(
    () =>
      getAmenityColumns({
        t,
        onView: (amenity) => router.push(`${AMENITIES_URI}/${amenity.id}`),
        onEdit: (amenity) => router.push(`${AMENITIES_URI}/${amenity.id}/edit`),
        onDelete: setDeleteTarget,
      }),
    [t, router]
  );

  // Search
  const handleSearch = () => {
    setAppliedSearch(search);
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        search,
        categoryId,
        sortBy,
        sortOrder,
      })
    );
  };

  // Category filter
  const handleCategoryChange = (value: string) => {
    const nextCategoryId = value === ALL_CATEGORIES ? "" : value;

    setCategoryId(nextCategoryId);
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        search: appliedSearch,
        categoryId: nextCategoryId,
        sortBy,
        sortOrder,
      })
    );
  };

  // Sort by
  const handleSortByChange = (value: string) => {
    setSortBy(value);
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        search: appliedSearch,
        categoryId,
        sortBy: value,
        sortOrder,
      })
    );
  };

  // Sort order
  const handleSortOrderChange = (value: AmenitySortOrder) => {
    setSortOrder(value);
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        search: appliedSearch,
        categoryId,
        sortBy,
        sortOrder: value,
      })
    );
  };

  // Clear filters
  const handleClearFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setCategoryId("");
    setSortBy(DEFAULT_SORT_BY);
    setSortOrder(DEFAULT_SORT_ORDER);
    setPage(1);

    setQuery(
      buildQuery({
        page: 1,
        limit,
        search: "",
        categoryId: "",
        sortBy: DEFAULT_SORT_BY,
        sortOrder: DEFAULT_SORT_ORDER,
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

  // Delete one amenity
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteAmenity(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // The mutation already surfaces the backend error through the toast.
    }
  };

  const hasFilter =
    search.trim() !== "" ||
    categoryId !== "" ||
    sortBy !== DEFAULT_SORT_BY ||
    sortOrder !== DEFAULT_SORT_ORDER;

  const sortOrderLabelKey = SORT_ORDER_OPTIONS.find(
    (option) => option.value === sortOrder
  )?.labelKey;

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
          {t("amenity_list.title")}
        </h1>

        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("amenity_list.description")}
        </p>
      </div>

      {/* Filter section */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* Search */}
          <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("amenity_list.search_placeholder")}
              className="pl-9"
            />
          </div>

          {/* Category filter */}
          <Select
            value={categoryId || ALL_CATEGORIES}
            onValueChange={(value) =>
              handleCategoryChange(value ?? ALL_CATEGORIES)
            }
            disabled={isLoadingCategories}
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("amenity_list.category_filter_label")}
            >
              <SelectValue
                placeholder={t("amenity_list.category_filter_label")}
              >
                {
                  categoryItems.find(
                    (option) => option.value === (categoryId || ALL_CATEGORIES)
                  )?.label
                }
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {categoryItems.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort by */}
          <Select
            value={sortBy}
            onValueChange={(value) =>
              handleSortByChange(value ?? DEFAULT_SORT_BY)
            }
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("amenity_list.sort_by_label")}
            >
              <SelectValue placeholder={t("amenity_list.sort_by_label")}>
                {SORT_BY_OPTIONS.find((option) => option.value === sortBy)
                  ? t(
                      SORT_BY_OPTIONS.find((option) => option.value === sortBy)!
                        .labelKey
                    )
                  : null}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {SORT_BY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort order */}
          <Select
            value={sortOrder}
            onValueChange={(value) =>
              handleSortOrderChange(value === "ASC" ? "ASC" : "DESC")
            }
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("amenity_list.sort_label")}
            >
              <SelectValue placeholder={t("amenity_list.sort_label")}>
                {sortOrderLabelKey ? t(sortOrderLabelKey) : null}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {SORT_ORDER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isCategoryError && (
          <p className="mt-2 text-xs font-medium text-destructive">
            {t("amenity_list.category_load_error")}
          </p>
        )}

        {/* Actions */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            onClick={handleSearch}
            className="h-11 rounded-[3px] bg-[#0071c2] px-5 text-white hover:bg-[#005999]"
          >
            <Search className="mr-2 h-4 w-4" />
            {t("filters.search")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleClearFilters}
            disabled={!hasFilter}
            className="h-11 rounded-[3px] border-[#0071c2] px-4 text-[#0071c2] hover:bg-[#ebf3ff] disabled:opacity-40"
          >
            <X className="mr-2 h-4 w-4" />
            {t("filters.clear")}
          </Button>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("amenity_list.load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("amenity_list.retry")}
          </Button>
        </div>
      )}

      {/* Data table */}
      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<AmenityItem>
          columns={columns}
          data={rows}
          uri={AMENITIES_URI}
          page={page}
          limit={limit}
          total={total}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          loading={isLoading || isFetching}
          allowAdd
          allowDelete={false}
        />
      </div>

      {/* Delete confirmation */}
      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("amenity_list.delete_title")}
        description={
          deleteTarget
            ? t("amenity_list.delete_description", {
                name: deleteTarget.name_en,
              })
            : t("amenity_list.delete_description", { name: "" })
        }
      />
    </div>
  );
}
