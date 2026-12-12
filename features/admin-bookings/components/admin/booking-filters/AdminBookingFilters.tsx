"use client";

import { useMemo, useState } from "react";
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

import type { AdminBookingQuery } from "@/features/admin-bookings/types/admin-booking.type";

const BOOKING_STATUS_OPTIONS = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "EXPIRED",
] as const;

const PAYMENT_STATUS_OPTIONS = [
  "PENDING",
  "SUCCESS",
  "FAILED",
  "REFUNDED",
] as const;

interface AdminBookingFilterDraft {
  bookingCode: string;
  status: string;
  paymentStatus: string;
  customerId: string;
  hotelId: string;
  partnerId: string;
  checkInFrom: string;
  checkInTo: string;
  checkOutFrom: string;
  checkOutTo: string;
  createdFrom: string;
  createdTo: string;
}

const EMPTY_DRAFT: AdminBookingFilterDraft = {
  bookingCode: "",
  status: "",
  paymentStatus: "",
  customerId: "",
  hotelId: "",
  partnerId: "",
  checkInFrom: "",
  checkInTo: "",
  checkOutFrom: "",
  checkOutTo: "",
  createdFrom: "",
  createdTo: "",
};

interface AdminBookingFiltersProps {
  onApply: (filters: Partial<AdminBookingQuery>) => void;
  onClear: () => void;
}

export default function AdminBookingFilters({
  onApply,
  onClear,
}: AdminBookingFiltersProps) {
  const t = useTranslations("admin_booking");
  const tBookingStatus = useTranslations("customer_booking");
  const tc = useTranslations("common");

  const [draft, setDraft] = useState<AdminBookingFilterDraft>(EMPTY_DRAFT);
  const [applied, setApplied] = useState<AdminBookingFilterDraft>(EMPTY_DRAFT);

  const isRangeInvalid = useMemo(
    () =>
      Boolean(
        draft.checkInFrom &&
          draft.checkInTo &&
          draft.checkInFrom > draft.checkInTo
      ) ||
      Boolean(
        draft.checkOutFrom &&
          draft.checkOutTo &&
          draft.checkOutFrom > draft.checkOutTo
      ) ||
      Boolean(
        draft.createdFrom &&
          draft.createdTo &&
          draft.createdFrom > draft.createdTo
      ),
    [draft]
  );

  const hasActiveFilters =
    draft.bookingCode ||
    draft.status ||
    draft.paymentStatus ||
    draft.customerId ||
    draft.hotelId ||
    draft.partnerId ||
    draft.checkInFrom ||
    draft.checkInTo ||
    draft.checkOutFrom ||
    draft.checkOutTo ||
    draft.createdFrom ||
    draft.createdTo ||
    applied.bookingCode ||
    applied.status ||
    applied.paymentStatus ||
    applied.customerId ||
    applied.hotelId ||
    applied.partnerId ||
    applied.checkInFrom ||
    applied.checkInTo ||
    applied.checkOutFrom ||
    applied.checkOutTo ||
    applied.createdFrom ||
    applied.createdTo;

  const handleApply = () => {
    if (isRangeInvalid) return;

    const filters: Partial<AdminBookingQuery> = {};

    if (draft.bookingCode.trim()) filters.booking_code = draft.bookingCode.trim();
    if (draft.status) filters.status = draft.status as AdminBookingQuery["status"];
    if (draft.paymentStatus)
      filters.payment_status = draft.paymentStatus as AdminBookingQuery["payment_status"];
    if (draft.customerId.trim()) filters.customer_id = draft.customerId.trim();
    if (draft.hotelId.trim()) filters.hotel_id = draft.hotelId.trim();
    if (draft.partnerId.trim()) filters.partner_id = draft.partnerId.trim();
    if (draft.checkInFrom) filters.check_in_from = draft.checkInFrom;
    if (draft.checkInTo) filters.check_in_to = draft.checkInTo;
    if (draft.checkOutFrom) filters.check_out_from = draft.checkOutFrom;
    if (draft.checkOutTo) filters.check_out_to = draft.checkOutTo;
    if (draft.createdFrom) filters.created_from = draft.createdFrom;
    if (draft.createdTo) filters.created_to = draft.createdTo;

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

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-code">{t("filter_booking_code")}</Label>
          <Input
            id="admin-bookings-code"
            type="text"
            value={draft.bookingCode}
            placeholder={t("search_placeholder")}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, bookingCode: event.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-status">{t("filter_status")}</Label>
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
              id="admin-bookings-status"
              className="h-11 w-full bg-white dark:bg-[#252b36]"
            >
              <SelectValue>
                {draft.status
                  ? tBookingStatus(`status.${draft.status}`)
                  : t("all_statuses")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("all_statuses")}</SelectItem>
              {BOOKING_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {tBookingStatus(`status.${status}`)}
                  </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-payment-status">
            {t("filter_payment_status")}
          </Label>
          <Select
            value={draft.paymentStatus || "ALL"}
            onValueChange={(value) =>
              setDraft((prev) => ({
                ...prev,
                paymentStatus: value === "ALL" ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger
              id="admin-bookings-payment-status"
              className="h-11 w-full bg-white dark:bg-[#252b36]"
            >
              <SelectValue>
                {draft.paymentStatus
                  ? tBookingStatus(`payment_status.${draft.paymentStatus}`)
                  : t("all_payment_statuses")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("all_payment_statuses")}</SelectItem>
              {PAYMENT_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {tBookingStatus(`payment_status.${status}`)}
                  </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-customer-id">
            {t("filter_customer_id")}
          </Label>
          <Input
            id="admin-bookings-customer-id"
            type="text"
            value={draft.customerId}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                customerId: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-hotel-id">{t("filter_hotel_id")}</Label>
          <Input
            id="admin-bookings-hotel-id"
            type="text"
            value={draft.hotelId}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                hotelId: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-partner-id">
            {t("filter_partner_id")}
          </Label>
          <Input
            id="admin-bookings-partner-id"
            type="text"
            value={draft.partnerId}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                partnerId: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-check-in-from">
            {t("filter_check_in_from")}
          </Label>
          <Input
            id="admin-bookings-check-in-from"
            type="date"
            value={draft.checkInFrom}
            max={draft.checkInTo || undefined}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                checkInFrom: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-check-in-to">{t("filter_check_in_to")}</Label>
          <Input
            id="admin-bookings-check-in-to"
            type="date"
            value={draft.checkInTo}
            min={draft.checkInFrom || undefined}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                checkInTo: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-check-out-from">
            {t("filter_check_out_from")}
          </Label>
          <Input
            id="admin-bookings-check-out-from"
            type="date"
            value={draft.checkOutFrom}
            max={draft.checkOutTo || undefined}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                checkOutFrom: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-check-out-to">
            {t("filter_check_out_to")}
          </Label>
          <Input
            id="admin-bookings-check-out-to"
            type="date"
            value={draft.checkOutTo}
            min={draft.checkOutFrom || undefined}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                checkOutTo: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-created-from">
            {t("filter_created_from")}
          </Label>
          <Input
            id="admin-bookings-created-from"
            type="date"
            value={draft.createdFrom}
            max={draft.createdTo || undefined}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                createdFrom: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-bookings-created-to">
            {t("filter_created_to")}
          </Label>
          <Input
            id="admin-bookings-created-to"
            type="date"
            value={draft.createdTo}
            min={draft.createdFrom || undefined}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                createdTo: event.target.value,
              }))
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
          {tc("filters.clear")}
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
