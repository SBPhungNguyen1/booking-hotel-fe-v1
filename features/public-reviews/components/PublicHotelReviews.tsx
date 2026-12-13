"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  MessageSquare,
  RefreshCw,
  Star,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ReviewPagination from "@/components/reviews/ReviewPagination";
import ReviewRatingSummary from "@/components/reviews/ReviewRatingSummary";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

import {
  usePublicReviews,
  usePublicReviewSummary,
} from "../hooks/use-public-review";
import { PublicReviewQuery } from "../types/public-review.type";
import PublicReviewCard from "./PublicReviewCard";
import PublicReviewFilters from "./PublicReviewFilters";

const PAGE_LIMIT = 5;

interface PublicHotelReviewsProps {
  hotelId: string;
}

export default function PublicHotelReviews({
  hotelId,
}: PublicHotelReviewsProps) {
  const t = useTranslations("public_reviews");
  const tc = useTranslations("common");

  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);

  const query = useMemo(() => {
    const reviewQuery = new PublicReviewQuery();
    reviewQuery.page = page;
    reviewQuery.limit = PAGE_LIMIT;
    reviewQuery.sort_by = "created_at";
    reviewQuery.sort_order = "DESC";

    if (rating) reviewQuery.rating = Number(rating);
    if (debouncedSearch.trim()) reviewQuery.search = debouncedSearch.trim();

    return reviewQuery;
  }, [page, rating, debouncedSearch]);

  const summaryQuery = usePublicReviewSummary(hotelId);
  const reviewsQuery = usePublicReviews(hotelId, query);

  const summary = summaryQuery.data?.data;
  const reviews = reviewsQuery.data?.data?.items ?? [];
  const meta = reviewsQuery.data?.data?.meta;
  const totalPages = meta?.total_pages ?? 1;
  const currentPage = meta?.page ?? page;

  const hasActiveFilters = Boolean(rating || search.trim());

  const handleClearFilters = () => {
    setRating("");
    setSearch("");
    setPage(1);
  };

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <div className="flex items-start gap-2">
        <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#0071c2]" />
        <div>
          <h2 className="text-lg font-bold text-[#003580] dark:text-white">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("subtitle")}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="min-w-0 rounded-md border border-[#e7e7e7] bg-[#fafcff] p-4 dark:border-white/10 dark:bg-[#222831]">
          {summaryQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-24" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : summaryQuery.isError ? (
            <div className="space-y-3 text-sm text-[#a80d18] dark:text-red-300">
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {t("summary_error")}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void summaryQuery.refetch()}
                className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            </div>
          ) : summary ? (
            <ReviewRatingSummary
              averageRating={summary.average_rating}
              totalReviews={summary.total_reviews}
              ratingDistribution={summary.rating_distribution}
            />
          ) : (
            <p className="text-sm text-[#595959] dark:text-gray-400">
              {t("empty_description")}
            </p>
          )}
        </aside>

        <div className="min-w-0 space-y-4">
          <PublicReviewFilters
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            rating={rating}
            onRatingChange={(value) => {
              setRating(value);
              setPage(1);
            }}
            onClear={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
            disabled={reviewsQuery.isFetching}
          />

          {reviewsQuery.isError ? (
            <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {t("load_error")}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void reviewsQuery.refetch()}
                className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea]"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            </div>
          ) : reviewsQuery.isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((index) => (
                <Skeleton key={index} className="h-32 w-full" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[#d1d9e6] px-6 py-10 text-center dark:border-white/15">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fff8e6] text-[#b38200] dark:bg-[#febb02]/15 dark:text-[#febb02]">
                <Star className="h-6 w-6" />
              </span>
              <h3 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
                {t("empty_title")}
              </h3>
              <p className="max-w-md text-sm text-[#595959] dark:text-gray-400">
                {hasActiveFilters
                  ? t("empty_filtered_description")
                  : t("empty_description")}
              </p>
            </div>
          ) : (
            <div
              className={`space-y-3 ${reviewsQuery.isFetching ? "opacity-60" : ""}`}
              aria-busy={reviewsQuery.isFetching}
            >
              {reviews.map((review) => (
                <PublicReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}

          {!reviewsQuery.isLoading &&
            !reviewsQuery.isError &&
            reviews.length > 0 && (
              <ReviewPagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
                disabled={reviewsQuery.isFetching}
              />
            )}
        </div>
      </div>
    </section>
  );
}
