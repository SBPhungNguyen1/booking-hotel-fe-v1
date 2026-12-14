"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CalendarDays, ChevronRight } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";

import {
  formatDateParam,
  formatDisplayDate,
  parseDateParam,
} from "../utils/public-hotel-options";

interface HotelDateRangePickerProps {
  checkInDate?: string;
  checkOutDate?: string;
  onChange: (next: { checkInDate?: string; checkOutDate?: string }) => void;
}

export default function HotelDateRangePicker({
  checkInDate,
  checkOutDate,
  onChange,
}: HotelDateRangePickerProps) {
  const t = useTranslations("public_hotel");
  const [open, setOpen] = useState(false);
  // Two months side by side need ~36rem incl. dialog padding; below the
  // `md` breakpoint (768px, also where the calendar switches months to a
  // row) show a single month and let the user navigate between months.
  const isMobile = useIsMobile();

  const from = parseDateParam(checkInDate);
  const to = parseDateParam(checkOutDate);
  const selected: DateRange | undefined = from ? { from, to } : undefined;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const label =
    checkInDate && checkOutDate
      ? `${formatDisplayDate(checkInDate)} → ${formatDisplayDate(checkOutDate)}`
      : checkInDate
        ? formatDisplayDate(checkInDate)
        : t("dates_placeholder");

  const handleSelect = (range: DateRange | undefined) => {
    if (!range?.from) {
      onChange({ checkInDate: undefined, checkOutDate: undefined });
      return;
    }

    // A same-day range is still waiting for a check-out date (min. 1 night).
    if (range.to && range.to.getTime() <= range.from.getTime()) {
      onChange({
        checkInDate: formatDateParam(range.from),
        checkOutDate: undefined,
      });
      return;
    }

    onChange({
      checkInDate: formatDateParam(range.from),
      checkOutDate: range.to ? formatDateParam(range.to) : undefined,
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-12 w-full justify-start gap-2 overflow-hidden bg-white px-3 text-left font-normal shadow-none hover:bg-white dark:bg-[#252b36] dark:hover:bg-[#263b55]"
        aria-label={`${t("check_in")} / ${t("check_out")}`}
      >
        <CalendarDays className="h-4 w-4 shrink-0 text-[#595959] dark:text-gray-400" />
        <span className="min-w-0 flex-1 truncate text-sm">
          {label}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#595959] dark:text-gray-400" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] w-[calc(100%-2rem)] overflow-y-auto rounded-md sm:max-w-md md:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-[#003580] dark:text-white">
              {t("select_dates")}
            </DialogTitle>
            <DialogDescription>
              {t("check_in")} — {t("check_out")}
            </DialogDescription>
          </DialogHeader>

          <div className="flex min-w-0 justify-center">
            <Calendar
              mode="range"
              selected={selected}
              onSelect={handleSelect}
              defaultMonth={from ?? today}
              disabled={{ before: today }}
              numberOfMonths={isMobile ? 1 : 2}
              className="[--cell-size:--spacing(8)] sm:[--cell-size:--spacing(9)]"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              disabled={!checkInDate && !checkOutDate}
              onClick={() =>
                onChange({ checkInDate: undefined, checkOutDate: undefined })
              }
              className="text-[#0071c2] hover:bg-[#f0f6ff] hover:text-[#003580]"
            >
              {t("clear_dates")}
            </Button>

            <Button type="button" onClick={() => setOpen(false)}>
              {t("done")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
