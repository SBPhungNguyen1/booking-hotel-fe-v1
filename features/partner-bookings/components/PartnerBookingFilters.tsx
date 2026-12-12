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

import type { PartnerBookingQuery } from "../types/partner-booking.type";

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

interface PartnerBookingFilterDraft {
  bookingCode: string;
  status: string;
  paymentStatus: string;
  hotelId: string;
  checkInFrom: string;
  checkInTo: string;
}

const EMPTY_DRAFT: PartnerBookingFilterDraft = {
  bookingCode: "",
  status: "",
  paymentStatus: "",
  hotelId: "",
  checkInFrom: "",
  checkInTo: "",
};

export interface PartnerHotelOption {
  id: string;
  name: string;
}

interface PartnerBookingFiltersProps {
  hotels: PartnerHotelOption[];
  hotelsLoading?: boolean;
  onApply: (filters: Partial<PartnerBookingQuery>) => void;
  onClear: () => void;
}

export default function PartnerBookingFilters({
  hotels,
  hotelsLoading = false,
  onApply,
  onClear,
}: PartnerBookingFiltersProps) {
  const t = useTranslations("partner_booking");
  const tStatus = useTranslations("customer_booking");
  const tc = useTranslations("common");

  const [draft, setDraft] = useState<PartnerBookingFilterDraft>(EMPTY_DRAFT);
  const [applied, setApplied] =
    useState<PartnerBookingFilterDraft>(EMPTY_DRAFT);

  const isRangeInvalid = useMemo(
    () =>
      Boolean(
        draft.checkInFrom &&
          draft.checkInTo &&
          draft.checkInFrom > draft.checkInTo
      ),
    [draft]
  );

  const hasActiveFilters =
    draft.bookingCode ||
    draft.status ||
    draft.paymentStatus ||
    draft.hotelId ||
    draft.checkInFrom ||
    draft.checkInTo ||
    applied.bookingCode ||
    applied.status ||
    applied.paymentStatus ||
    applied.hotelId ||
    applied.checkInFrom ||
    applied.checkInTo;

  const selectedHotelName = draft.hotelId
    ? hotels.find((hotel) => hotel.id === draft.hotelId)?.name
    : undefined;

  const handleApply = () => {
    if (isRangeInvalid) return;

    const filters: Partial<PartnerBookingQuery> = {};

    if (draft.bookingCode.trim()) {
      filters.booking_code = draft.bookingCode.trim();
    }
    if (draft.status) {
      filters.status = draft.status as PartnerBookingQuery["status"];
    }
    if (draft.paymentStatus) {
      filters.payment_status =
        draft.paymentStatus as PartnerBookingQuery["payment_status"];
    }
    if (draft.hotelId) filters.hotel_id = draft.hotelId;
    if (draft.checkInFrom) filters.check_in_from = draft.checkInFrom;
    if (draft.checkInTo) filters.check_in_to = draft.checkInTo;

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

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="space-y-1.5">
          <Label htmlFor="partner-bookings-code">
            {t("filter_booking_code")}
          </Label>
          <Input
            id="partner-bookings-code"
            type="text"
            value={draft.bookingCode}
            placeholder={t("booking_code_placeholder")}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                bookingCode: event.target.value,
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-bookings-status">{t("filter_status")}</Label>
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
              id="partner-bookings-status"
              className="h-11 w-full bg-white dark:bg-[#252b36]"
            >
              <SelectValue>
                {draft.status
                  ? tStatus(`status.${draft.status}`)
                  : t("all_statuses")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("all_statuses")}</SelectItem>
              {BOOKING_STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  {tStatus(`status.${status}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-bookings-payment-status">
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
              id="partner-bookings-payment-status"
              className="h-11 w-full bg-white dark:bg-[#252b36]"
            >
              <SelectValue>
                {draft.paymentStatus
                  ? tStatus(`payment_status.${draft.paymentStatus}`)
                  : t("all_payment_statuses")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("all_payment_statuses")}</SelectItem>
              {PAYMENT_STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  {tStatus(`payment_status.${status}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-bookings-hotel">{t("filter_hotel")}</Label>
          <Select
            value={draft.hotelId || "ALL"}
            disabled={hotelsLoading}
            onValueChange={(value) =>
              setDraft((prev) => ({
                ...prev,
                hotelId: value === "ALL" ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger
              id="partner-bookings-hotel"
              className="h-11 w-full bg-white dark:bg-[#252b36]"
            >
              <SelectValue>
                {hotelsLoading && !draft.hotelId
                  ? t("hotels_loading")
                  : draft.hotelId
                    ? (selectedHotelName ?? draft.hotelId)
                    : t("all_hotels")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t("all_hotels")}</SelectItem>
              {hotels.map((hotel) => (
                <SelectItem key={hotel.id} value={hotel.id}>
                  {hotel.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-bookings-check-in-from">
            {t("filter_check_in_from")}
          </Label>
          <Input
            id="partner-bookings-check-in-from"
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
          <Label htmlFor="partner-bookings-check-in-to">
            {t("filter_check_in_to")}
          </Label>
          <Input
            id="partner-bookings-check-in-to"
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
