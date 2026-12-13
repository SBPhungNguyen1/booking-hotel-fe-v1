"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Filter,
  MessageSquare,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import ReviewPagination from "@/components/reviews/ReviewPagination";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

import { useMyReviews } from "../hooks/use-review";
import { MyReviewQuery, type ReviewData } from "../types/review.type";
import DeleteReviewDialog from "./DeleteReviewDialog";
import EditReviewDialog from "./EditReviewDialog";
import MyReviewCard from "./MyReviewCard";

const PAGE_LIMIT = 8;

export default function MyReviewsPage() {
  const t = useTranslations("customer_reviews");
  const tShared = useTranslations("reviews_shared");
  const tc = useTranslations("common");

  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);

  const [editTarget, setEditTarget] = useState<ReviewData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReviewData | null>(null);

  const query = useMemo(() => {
    const reviewQuery = new MyReviewQuery();
    reviewQuery.page = page;
    reviewQuery.limit = PAGE_LIMIT;
    reviewQuery.sort_by = "created_at";
    reviewQuery.sort_order = "DESC";

    if (rating) reviewQuery.rating = Number(rating);
    if (debouncedSearch.trim()) reviewQuery.search = debouncedSearch.trim();

    return reviewQuery;
  }, [page, rating, debouncedSearch]);

  const { data, isLoading, isFetching, isError, refetch } =
    useMyReviews(query);

  const reviews = data?.data?.items ?? [];
  const meta = data?.data?.meta;
  const totalPages = meta?.total_pages ?? 1;
  const currentPage = meta?.page ?? page;

  const hasActiveFilters = Boolean(rating || search.trim());

  const handleClearFilters = () => {
    setRating("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/customer/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("back_to_bookings")}
          </Link>

          <h1 className="mt-2 text-2xl font-bold text-[#003580] dark:text-white">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("subtitle")}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void refetch()}
          disabled={isFetching}
          aria-busy={isFetching}
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          {t("refresh")}
        </Button>
      </div>

      <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#003580] dark:text-white">
          <Filter className="h-4 w-4 text-[#0071c2]" />
          {t("filters_title")}
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="my-reviews-search">{t("filter_search")}</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959] dark:text-gray-400" />
              <Input
                id="my-reviews-search"
                type="search"
                value={search}
                placeholder={t("search_placeholder")}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="my-reviews-rating">{t("filter_rating")}</Label>
            <Select
              value={rating || "ALL"}
              onValueChange={(value) => {
                setRating(value === "ALL" ? "" : (value ?? ""));
                setPage(1);
              }}
            >
              <SelectTrigger
                id="my-reviews-rating"
                className="h-11 w-full bg-white dark:bg-[#252b36]"
              >
                <SelectValue>
                  {rating
                    ? tShared("rating_stars", { count: Number(rating) })
                    : t("all_ratings")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">{t("all_ratings")}</SelectItem>
                {[5, 4, 3, 2, 1].map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {tShared("rating_stars", { count: value })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-[#e7e7e7] pt-4 dark:border-white/10">
          <Button
            type="button"
            variant="outline"
            onClick={handleClearFilters}
            disabled={!hasActiveFilters}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <X className="mr-2 h-4 w-4" />
            {tc("filters.clear")}
          </Button>
        </div>
      </section>

      {isError ? (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {t("load_error")}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-48 w-full" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <MessageSquare className="h-8 w-8" />
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
              {t("empty_title")}
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
              {hasActiveFilters
                ? t("empty_filtered_description")
                : t("empty_description")}
            </p>
          </div>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleClearFilters}
              className="mt-2 border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
            >
              <X className="mr-2 h-4 w-4" />
              {tc("filters.clear")}
            </Button>
          ) : (
            <Button
              nativeButton={false}
              render={<Link href="/customer/bookings" />}
              className="mt-2 bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {t("back_to_bookings")}
            </Button>
          )}
        </div>
      ) : (
        <div className={`space-y-3 ${isFetching ? "opacity-60" : ""}`}>
          {reviews.map((review) => (
            <MyReviewCard
              key={review.id}
              review={review}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {!isLoading && !isError && reviews.length > 0 && (
        <ReviewPagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
          disabled={isFetching}
        />
      )}

      {editTarget && (
        <EditReviewDialog
          review={editTarget}
          open
          onOpenChange={(open) => {
            if (!open) setEditTarget(null);
          }}
        />
      )}

      {deleteTarget && (
        <DeleteReviewDialog
          review={deleteTarget}
          open
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        />
      )}
    </div>
  );
}
