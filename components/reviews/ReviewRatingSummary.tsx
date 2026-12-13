"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import ReviewStars from "./ReviewStars";

interface RatingDistribution {
  "1": number;
  "2": number;
  "3": number;
  "4": number;
  "5": number;
}

interface ReviewRatingSummaryProps {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: RatingDistribution;
  className?: string;
}

const RATING_VALUES = [5, 4, 3, 2, 1] as const;

/**
 * Average score plus a 5→1 star distribution. Counts and the average are
 * display-only values returned by the review summary API.
 */
export default function ReviewRatingSummary({
  averageRating,
  totalReviews,
  ratingDistribution,
  className,
}: ReviewRatingSummaryProps) {
  const t = useTranslations("reviews_shared");

  const safeAverage = Number.isFinite(averageRating)
    ? Math.min(5, Math.max(0, averageRating))
    : 0;

  return (
    <div className={cn("space-y-4", className)}>
      <div>
        <p className="text-4xl font-bold leading-none text-[#003580] dark:text-white">
          {safeAverage.toFixed(1)}
        </p>
        <div className="mt-2">
          <ReviewStars rating={safeAverage} starClassName="h-4 w-4" />
        </div>
        <p className="mt-1.5 text-sm text-[#595959] dark:text-gray-400">
          {t("reviews_count", { count: totalReviews })}
        </p>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wide text-[#595959] dark:text-gray-400">
          {t("rating_distribution")}
        </h3>

        <ul className="mt-2 space-y-1.5">
          {RATING_VALUES.map((rating) => {
            const count =
              ratingDistribution[
                String(rating) as keyof RatingDistribution
              ] ?? 0;
            const percentage =
              totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

            return (
              <li
                key={rating}
                className="flex items-center gap-2 text-xs text-[#595959] dark:text-gray-400"
              >
                <span className="w-14 shrink-0">
                  {t("rating_stars", { count: rating })}
                </span>
                <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#e7e7e7] dark:bg-white/10">
                  <span
                    className="block h-full rounded-full bg-[#febb02]"
                    style={{ width: `${percentage}%` }}
                  />
                </span>
                <span className="w-8 shrink-0 text-right tabular-nums">
                  {count}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
