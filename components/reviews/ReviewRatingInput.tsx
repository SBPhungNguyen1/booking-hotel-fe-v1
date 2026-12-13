"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

interface ReviewRatingInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  id?: string;
}

/**
 * Accessible star picker backed by a radiogroup. The selected value is always
 * an integer from 1 to 5, matching the review API schemas.
 */
export default function ReviewRatingInput({
  value,
  onChange,
  disabled = false,
  id,
}: ReviewRatingInputProps) {
  const t = useTranslations("reviews_shared");

  return (
    <div
      id={id}
      role="radiogroup"
      aria-label={t("rating_label")}
      className="inline-flex items-center gap-1"
    >
      {[1, 2, 3, 4, 5].map((rating) => {
        const selected = value === rating;

        return (
          <button
            key={rating}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={t("stars_aria", { rating })}
            disabled={disabled}
            onClick={() => onChange(rating)}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-[3px] transition-colors",
              "hover:bg-[#fff8e6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071c2]/30",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "dark:hover:bg-[#febb02]/10"
            )}
          >
            <Star
              aria-hidden="true"
              className={cn(
                "h-7 w-7 transition-colors",
                rating <= value
                  ? "fill-[#febb02] text-[#febb02]"
                  : "fill-transparent text-[#cfd6e0] dark:text-gray-600"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
