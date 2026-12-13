"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface ReviewPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export default function ReviewPagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
}: ReviewPaginationProps) {
  const t = useTranslations("reviews_shared");

  if (totalPages <= 1) return null;

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e7e7] pt-4 dark:border-white/10"
      aria-label={t("pagination_label")}
    >
      <p className="text-sm text-[#595959] dark:text-gray-400">
        {t("page_of", { page, totalPages })}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          {t("pagination_previous")}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
        >
          {t("pagination_next")}
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
