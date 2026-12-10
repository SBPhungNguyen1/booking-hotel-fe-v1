"use client";

import { useTranslations } from "next-intl";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PublicHotelEmptyStateProps {
  onClear: () => void;
}

export default function PublicHotelEmptyState({
  onClear,
}: PublicHotelEmptyStateProps) {
  const t = useTranslations("public_hotel");

  return (
    <div className="flex flex-col items-center rounded-md border border-dashed border-[#b8d2f0] bg-white px-4 py-14 text-center dark:border-white/15 dark:bg-[#1c1f26]">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        <SearchX className="h-7 w-7" />
      </span>

      <h2 className="mt-4 text-lg font-bold text-[#003580] dark:text-white">
        {t("empty_title")}
      </h2>

      <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
        {t("empty_description")}
      </p>

      <Button type="button" onClick={onClear} className="mt-5">
        {t("clear_search")}
      </Button>
    </div>
  );
}
