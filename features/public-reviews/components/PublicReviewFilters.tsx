"use client";

import { useTranslations } from "next-intl";
import { Search, X } from "lucide-react";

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

interface PublicReviewFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  rating: string;
  onRatingChange: (value: string) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
  disabled?: boolean;
}

export default function PublicReviewFilters({
  search,
  onSearchChange,
  rating,
  onRatingChange,
  onClear,
  hasActiveFilters,
  disabled = false,
}: PublicReviewFiltersProps) {
  const t = useTranslations("public_reviews");
  const tShared = useTranslations("reviews_shared");
  const tc = useTranslations("common");

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-1.5">
          <Label htmlFor="public-reviews-search">
            {t("filter_search")}
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959] dark:text-gray-400" />
            <Input
              id="public-reviews-search"
              type="search"
              value={search}
              disabled={disabled}
              placeholder={t("search_placeholder")}
              onChange={(event) => onSearchChange(event.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="public-reviews-rating">{t("filter_rating")}</Label>
          <Select
            value={rating || "ALL"}
            disabled={disabled}
            onValueChange={(value) =>
              onRatingChange(value === "ALL" ? "" : (value ?? ""))
            }
          >
            <SelectTrigger
              id="public-reviews-rating"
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

      {hasActiveFilters && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClear}
            disabled={disabled}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <X className="mr-2 h-4 w-4" />
            {tc("filters.clear")}
          </Button>
        </div>
      )}
    </div>
  );
}
