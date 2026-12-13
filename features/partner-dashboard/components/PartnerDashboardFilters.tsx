"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Filter, RefreshCw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PartnerDashboardQuery } from "@/features/dashboard/types/partner-dashboard.type";

interface PartnerDashboardFilterDraft {
  from: string;
  to: string;
}

const EMPTY_DRAFT: PartnerDashboardFilterDraft = {
  from: "",
  to: "",
};

interface PartnerDashboardFiltersProps {
  onApply: (query: PartnerDashboardQuery) => void;
  onClear: () => void;
}

export default function PartnerDashboardFilters({
  onApply,
  onClear,
}: PartnerDashboardFiltersProps) {
  const t = useTranslations("partner_dashboard");

  const [draft, setDraft] = useState<PartnerDashboardFilterDraft>(EMPTY_DRAFT);
  const [applied, setApplied] = useState<PartnerDashboardFilterDraft>(EMPTY_DRAFT);

  const isRangeInvalid = Boolean(
    draft.from && draft.to && draft.from > draft.to
  );

  const hasActiveFilters =
    Boolean(draft.from) || Boolean(draft.to) || Boolean(applied.from) || Boolean(applied.to);

  const handleApply = () => {
    if (isRangeInvalid) return;

    const query: PartnerDashboardQuery = {};

    if (draft.from) query.from = draft.from;
    if (draft.to) query.to = draft.to;

    setApplied(draft);
    onApply(query);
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

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="partner-dashboard-from">{t("filter_from")}</Label>
          <Input
            id="partner-dashboard-from"
            type="date"
            value={draft.from}
            max={draft.to || undefined}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, from: event.target.value }))
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="partner-dashboard-to">{t("filter_to")}</Label>
          <Input
            id="partner-dashboard-to"
            type="date"
            value={draft.to}
            min={draft.from || undefined}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, to: event.target.value }))
            }
          />
        </div>
      </div>

      {isRangeInvalid && (
        <p className="mt-2 text-xs font-medium text-destructive">
          {t("invalid_range")}
        </p>
      )}

      <div className="mt-4 flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-4 dark:border-white/10 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={handleClear}
          disabled={!hasActiveFilters}
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
        >
          <X className="mr-2 h-4 w-4" />
          {t("clear_filters")}
        </Button>
        <Button
          type="button"
          onClick={handleApply}
          disabled={isRangeInvalid}
          className="bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {t("apply_filters")}
        </Button>
      </div>
    </section>
  );
}
