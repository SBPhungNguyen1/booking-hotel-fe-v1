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

import useCategory from "../hooks/use-category";
import { CategoryQuery, type CategoryItem } from "../types/category.type";
import { getCategoryColumns } from "./columns";

const CATEGORIES_URI = "/admin/categories";

type CategoryOrder = "ASC" | "DESC";

const SORT_ORDER_OPTIONS: { value: CategoryOrder; labelKey: string }[] = [
  { value: "ASC", labelKey: "category_list.sort_asc" },
  { value: "DESC", labelKey: "category_list.sort_desc" },
];

const buildQuery = ({
  page,
  limit,
  search,
  order,
}: {
  page: number;
  limit: number;
  search: string;
  order: CategoryOrder;
}): CategoryQuery => {
  const query = new CategoryQuery();

  query.page = page;
  query.limit = limit;
  query.order = order;

  if (search.trim()) {
    query.search = search.trim();
  }

  return query;
};

export default function CategoryPage() {
  const t = useTranslations("index");
  const router = useRouter();

  const { useCategoryList, useCategoryDelete } = useCategory();

  // UI state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Filter state
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [order, setOrder] = useState<CategoryOrder>("ASC");

  // Query state
  const [query, setQuery] = useState<CategoryQuery>(() =>
    buildQuery({ page: 1, limit: 10, search: "", order: "ASC" })
  );

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);

  // API
  const { data, isLoading, isFetching, isError, refetch } =
    useCategoryList(query);

  const { mutateAsync: deleteCategory, isPending: isDeleting } =
    useCategoryDelete();

  // Response mapping
  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  // Table columns
  const columns = useMemo(
    () =>
      getCategoryColumns({
        t,
        onView: (category) => router.push(`${CATEGORIES_URI}/${category.id}`),
        onEdit: (category) =>
          router.push(`${CATEGORIES_URI}/${category.id}/edit`),
        onDelete: setDeleteTarget,
      }),
    [t, router]
  );

  // Search
  const handleSearch = () => {
    setAppliedSearch(search);
    setPage(1);

    setQuery(buildQuery({ page: 1, limit, search, order }));
  };

  // Sorting by display_order
  const handleOrderChange = (value: CategoryOrder) => {
    setOrder(value);
    setPage(1);

    setQuery(buildQuery({ page: 1, limit, search: appliedSearch, order: value }));
  };

  // Clear filters
  const handleClearFilters = () => {
    setSearch("");
    setAppliedSearch("");
    setOrder("ASC");
    setPage(1);

    setQuery(buildQuery({ page: 1, limit, search: "", order: "ASC" }));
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

  // Delete one category
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // The mutation already surfaces the backend error through the toast.
    }
  };

  const hasFilter = search.trim() !== "" || order !== "ASC";

  const sortOrderLabelKey = SORT_ORDER_OPTIONS.find(
    (option) => option.value === order
  )?.labelKey;

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
          {t("category_list.title")}
        </h1>

        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("category_list.description")}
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
              placeholder={t("category_list.search_placeholder")}
              className="pl-9"
            />
          </div>

          {/* Sort order */}
          <Select
            value={order}
            onValueChange={(value) =>
              handleOrderChange(value === "DESC" ? "DESC" : "ASC")
            }
          >
            <SelectTrigger
              className="h-11 w-full"
              aria-label={t("category_list.sort_label")}
            >
              <SelectValue placeholder={t("category_list.sort_label")}>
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
            <span>{t("category_list.load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("category_list.retry")}
          </Button>
        </div>
      )}

      {/* Data table */}
      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<CategoryItem>
          columns={columns}
          data={rows}
          uri={CATEGORIES_URI}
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
        title={t("category_list.delete_title")}
        description={
          deleteTarget
            ? t("category_list.delete_description", {
                name: deleteTarget.name_en,
              })
            : t("category_list.delete_description", { name: "" })
        }
      />
    </div>
  );
}
