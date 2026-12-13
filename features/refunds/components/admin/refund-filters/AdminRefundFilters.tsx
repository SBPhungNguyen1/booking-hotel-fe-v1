"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Filter, RefreshCw, X } from "lucide-react";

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

import type { RefundQuery, RefundStatus } from "../../../types/refund.type";

const REFUND_STATUS_OPTIONS: RefundStatus[] = [
  "PENDING",
  "PROCESSING",
  "SUCCEEDED",
  "FAILED",
];

interface AdminRefundFilterDraft {
  status: string;
  paymentId: string;
  bookingId: string;
}

const EMPTY_DRAFT: AdminRefundFilterDraft = {
  status: "",
  paymentId: "",
  bookingId: "",
};

interface AdminRefundFiltersProps {
  onApply: (filters: Partial<RefundQuery>) => void;
  onClear: () => void;
}

export default function AdminRefundFilters({
  onApply,
  onClear,
}: AdminRefundFiltersProps) {
  const t = useTranslations("admin_refund");
  const tc = useTranslations("common");

  const [draft, setDraft] = useState<AdminRefundFilterDraft>(EMPTY_DRAFT);
  const [applied, setApplied] = useState<AdminRefundFilterDraft>(EMPTY_DRAFT);

  const hasActiveFilters =
    draft.status ||
    draft.paymentId ||
    draft.bookingId ||
    applied.status ||
    applied.paymentId ||
    applied.bookingId;

  const handleApply = () => {
    const filters: Partial<RefundQuery> = {};

    if (draft.status)
      filters.status = draft.status as RefundStatus;
    if (draft.paymentId.trim()) filters.payment_id = draft.paymentId.trim();
    if (draft.bookingId.trim()) filters.booking_id = draft.bookingId.trim();

    setApplied(draft);
    onApply(filters);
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

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="admin-refunds-status">{t("filter_status")}</Label>
          <Select
            value={draft.status || "ALL"}
            onValueChange={(value) =>
              setDraft((prev) => ({
                ...prev,
                status: value === "ALL" ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger
              id="admin-refunds-status"
              className="h-11 w-full bg-white dark:bg-[#252b36]"
            >
              <SelectValue>
                {draft.status
                  ? t(`status.${draft.status}`)
                  : t("all_statuses")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("all_statuses")}</SelectItem>
              {REFUND_STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  {t(`status.${status}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-refunds-payment-id">
            {t("filter_payment_id")}
          </Label>
          <Input
            id="admin-refunds-payment-id"
            type="text"
            value={draft.paymentId}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, paymentId: event.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-refunds-booking-id">
            {t("filter_booking_id")}
          </Label>
          <Input
            id="admin-refunds-booking-id"
            type="text"
            value={draft.bookingId}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, bookingId: event.target.value }))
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
