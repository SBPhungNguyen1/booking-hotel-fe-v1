"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

interface ReviewStarsProps {
  rating: number;
  className?: string;
  starClassName?: string;
  showValue?: boolean;
}

/**
 * Read-only star display for a 1–5 review rating. Rounds to the nearest whole
 * star because the review APIs return integer ratings.
 */
export default function ReviewStars({
  rating,
  className,
  starClassName = "h-4 w-4",
  showValue = false,
}: ReviewStarsProps) {
  const t = useTranslations("reviews_shared");

  const safeRating = Number.isFinite(rating)
    ? Math.min(5, Math.max(0, Math.round(rating)))
    : 0;

  return (
    <span
      className={cn("inline-flex items-center gap-1", className)}
      role="img"
      aria-label={t("stars_aria", { rating: safeRating })}
    >
      <span className="inline-flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            aria-hidden="true"
            className={cn(
              starClassName,
              index < safeRating
                ? "fill-[#febb02] text-[#febb02]"
                : "fill-transparent text-[#cfd6e0] dark:text-gray-600"
            )}
          />
        ))}
      </span>

      {showValue && (
        <span className="text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
          {safeRating.toFixed(1)}
        </span>
      )}
    </span>
  );
}
