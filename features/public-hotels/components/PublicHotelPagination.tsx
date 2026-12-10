"use client";

import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PublicHotelPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

function getPageWindow(page: number, totalPages: number): number[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([
    1,
    2,
    page - 1,
    page,
    page + 1,
    totalPages - 1,
    totalPages,
  ]);

  return [...pages]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);
}

export default function PublicHotelPagination({
  page,
  totalPages,
  onPageChange,
  disabled,
}: PublicHotelPaginationProps) {
  const t = useTranslations("public_hotel");

  if (totalPages <= 1) return null;

  const pages = getPageWindow(page, totalPages);
  const goToPage = (next: number) => {
    if (next < 1 || next > totalPages || next === page || disabled) return;
    onPageChange(next);
  };

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-1.5"
      aria-label="Pagination"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || page <= 1}
        onClick={() => goToPage(page - 1)}
        className="h-10 gap-1 border-[#0071c2] px-3 text-[#0071c2] hover:bg-[#ebf3ff] disabled:border-[#d1d9e6] disabled:text-gray-400"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">{t("pagination_previous")}</span>
      </Button>

      {pages.map((pageNumber, index) => {
        const previous = pages[index - 1];
        const showEllipsis =
          previous !== undefined && pageNumber - previous > 1;

        return (
          <span key={pageNumber} className="inline-flex items-center gap-1.5">
            {showEllipsis && (
              <span aria-hidden="true" className="px-1 text-[#595959]">
                …
              </span>
            )}

            <Button
              type="button"
              size="sm"
              variant={pageNumber === page ? "default" : "outline"}
              disabled={disabled}
              onClick={() => goToPage(pageNumber)}
              aria-current={pageNumber === page ? "page" : undefined}
              className={
                pageNumber === page
                  ? "h-10 min-w-10 bg-[#0071c2] text-white hover:bg-[#005fa3]"
                  : "h-10 min-w-10 border-[#d1d9e6] hover:border-[#0071c2] hover:bg-[#f0f6ff] hover:text-[#003580]"
              }
            >
              {pageNumber}
            </Button>
          </span>
        );
      })}

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || page >= totalPages}
        onClick={() => goToPage(page + 1)}
        className="h-10 gap-1 border-[#0071c2] px-3 text-[#0071c2] hover:bg-[#ebf3ff] disabled:border-[#d1d9e6] disabled:text-gray-400"
      >
        <span className="hidden sm:inline">{t("pagination_next")}</span>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}
