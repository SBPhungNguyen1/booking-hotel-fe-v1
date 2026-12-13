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

import type { AdminReviewQuery } from "../types/admin-review.type";

interface AdminReviewFilterDraft {
  search: string;
  rating: string;
  hotelId: string;
  customerId: string;
  partnerId: string;
}

const EMPTY_DRAFT: AdminReviewFilterDraft = {
  search: "",
  rating: "",
  hotelId: "",
  customerId: "",
  partnerId: "",
};

const buildFilters = (
  draft: AdminReviewFilterDraft,
  search: string = draft.search
): Partial<AdminReviewQuery> => {
  const filters: Partial<AdminReviewQuery> = {};

  if (search.trim()) filters.search = search.trim();
  if (draft.rating) filters.rating = Number(draft.rating);
  if (draft.hotelId.trim()) filters.hotel_id = draft.hotelId.trim();
  if (draft.customerId.trim()) filters.customer_id = draft.customerId.trim();
  if (draft.partnerId.trim()) filters.partner_id = draft.partnerId.trim();

  return filters;
};

interface AdminReviewFiltersProps {
  onApply: (filters: Partial<AdminReviewQuery>) => void;
  onClear: () => void;
}

export default function AdminReviewFilters({
  onApply,
  onClear,
}: AdminReviewFiltersProps) {
  const t = useTranslations("admin_reviews");
  const tShared = useTranslations("reviews_shared");
  const tc = useTranslations("common");

  const [draft, setDraft] = useState<AdminReviewFilterDraft>(EMPTY_DRAFT);
  const [applied, setApplied] = useState<AdminReviewFilterDraft>(EMPTY_DRAFT);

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
    draft.search ||
    draft.rating ||
    draft.hotelId ||
    draft.customerId ||
    draft.partnerId ||
    applied.search ||
    applied.rating ||
    applied.hotelId ||
    applied.customerId ||
    applied.partnerId;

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

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <div className="space-y-1.5">
          <Label htmlFor="admin-reviews-search">{t("filter_search")}</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959] dark:text-gray-400" />
            <Input
              id="admin-reviews-search"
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
          <Label htmlFor="admin-reviews-rating">{t("filter_rating")}</Label>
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
              id="admin-reviews-rating"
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

        <div className="space-y-1.5">
          <Label htmlFor="admin-reviews-hotel-id">
            {t("filter_hotel_id")}
          </Label>
          <Input
            id="admin-reviews-hotel-id"
            type="text"
            value={draft.hotelId}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, hotelId: event.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-reviews-customer-id">
            {t("filter_customer_id")}
          </Label>
          <Input
            id="admin-reviews-customer-id"
            type="text"
            value={draft.customerId}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, customerId: event.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-reviews-partner-id">
            {t("filter_partner_id")}
          </Label>
          <Input
            id="admin-reviews-partner-id"
            type="text"
            value={draft.partnerId}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, partnerId: event.target.value }))
            }
          />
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
