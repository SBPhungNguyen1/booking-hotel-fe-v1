"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Filter, RefreshCw, Search, X } from "lucide-react";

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
import { useDebouncedValue } from "@/hooks/use-debounced-value";

import type { PartnerHotelReviewQuery } from "../types/partner-review.type";

interface PartnerReviewFilterDraft {
  search: string;
  rating: string;
}

const EMPTY_DRAFT: PartnerReviewFilterDraft = {
  search: "",
  rating: "",
};

const buildFilters = (
  draft: PartnerReviewFilterDraft,
  search: string = draft.search
): Partial<PartnerHotelReviewQuery> => {
  const filters: Partial<PartnerHotelReviewQuery> = {};

  if (search.trim()) filters.search = search.trim();
  if (draft.rating) filters.rating = Number(draft.rating);

  return filters;
};

interface PartnerReviewFiltersProps {
  onApply: (filters: Partial<PartnerHotelReviewQuery>) => void;
  onClear: () => void;
}

export default function PartnerReviewFilters({
  onApply,
  onClear,
}: PartnerReviewFiltersProps) {
  const t = useTranslations("partner_reviews");
  const tShared = useTranslations("reviews_shared");
  const tc = useTranslations("common");

  const [draft, setDraft] = useState<PartnerReviewFilterDraft>(EMPTY_DRAFT);
  const [applied, setApplied] =
    useState<PartnerReviewFilterDraft>(EMPTY_DRAFT);

  const draftRef = useRef(draft);
  const debouncedSearch = useDebouncedValue(draft.search, 400);
  const isFirstRender = useRef(true);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    onApply(buildFilters(draftRef.current, debouncedSearch));
  }, [debouncedSearch, onApply]);

  const hasActiveFilters =
    draft.search || draft.rating || applied.search || applied.rating;

  const handleApply = () => {
    setApplied(draft);
    onApply(buildFilters(draft));
  };

  const handleClear = () => {
    setDraft(EMPTY_DRAFT);
    setApplied(EMPTY_DRAFT);
    onClear();
  };

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5">
      <h2 className="flex items-center gap-2 text-sm font-bold text-[#003580] dark:text-white">
        <Filter className="h-4 w-4 text-[#0071c2]" />
        {t("filters_title")}
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
        <div className="space-y-1.5">
          <Label htmlFor="partner-reviews-search">{t("filter_search")}</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959] dark:text-gray-400" />
            <Input
              id="partner-reviews-search"
              type="search"
              value={draft.search}
              placeholder={t("search_placeholder")}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, search: event.target.value }))
              }
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-reviews-rating">{t("filter_rating")}</Label>
          <Select
            value={draft.rating || "ALL"}
            onValueChange={(value) =>
              setDraft((prev) => ({
                ...prev,
                rating: value === "ALL" ? "" : (value ?? ""),
              }))
            }
          >
            <SelectTrigger
              id="partner-reviews-rating"
              className="h-11 w-full bg-white dark:bg-[#252b36]"
            >
              <SelectValue>
                {draft.rating
                  ? tShared("rating_stars", { count: Number(draft.rating) })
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

      <div className="mt-4 flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={handleClear}
          disabled={!hasActiveFilters}
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
        >
          <X className="mr-2 h-4 w-4" />
          {tc("filters.clear")}
        </Button>

        <Button
          type="button"
          onClick={handleApply}
          className="bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {t("apply_filters")}
        </Button>
      </div>
    </section>
  );
}
