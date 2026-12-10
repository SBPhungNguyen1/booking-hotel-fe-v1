"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Minus, Plus, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface HotelGuestSelection {
  adults: number;
  children: number;
  rooms: number;
}

interface HotelGuestSelectorProps {
  value: HotelGuestSelection;
  onChange: (next: HotelGuestSelection) => void;
}

const LIMITS = {
  adults: { min: 1, max: 10 },
  children: { min: 0, max: 10 },
  rooms: { min: 1, max: 10 },
} as const;

function CounterRow({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium">{label}</span>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`${label} -`}
          className="rounded-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] disabled:border-[#d1d9e6] disabled:text-gray-400"
        >
          <Minus className="h-4 w-4" />
        </Button>

        <span className="w-6 text-center text-sm font-semibold" aria-live="polite">
          {value}
        </span>

        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label={`${label} +`}
          className="rounded-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] disabled:border-[#d1d9e6] disabled:text-gray-400"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export default function HotelGuestSelector({
  value,
  onChange,
}: HotelGuestSelectorProps) {
  const t = useTranslations("public_hotel");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-12 w-full justify-start gap-2 overflow-hidden bg-white px-3 text-left font-normal shadow-none hover:bg-white dark:bg-[#252b36] dark:hover:bg-[#263b55]"
        aria-label={t("guests")}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Users className="h-4 w-4 shrink-0 text-[#595959] dark:text-gray-400" />
        <span className="min-w-0 flex-1 truncate text-sm">
          {t("guests_summary", {
            adults: value.adults,
            children: value.children,
            rooms: value.rooms,
          })}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#595959] dark:text-gray-400" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-md">
          <DialogHeader>
            <DialogTitle className="text-[#003580] dark:text-white">
              {t("guests")}
            </DialogTitle>
            <DialogDescription>{t("booking_guests_label")}</DialogDescription>
          </DialogHeader>

          <div className="divide-y divide-[#e7e7e7] dark:divide-white/10">
            <CounterRow
              label={t("adults")}
              value={value.adults}
              min={LIMITS.adults.min}
              max={LIMITS.adults.max}
              onChange={(adults) => onChange({ ...value, adults })}
            />
            <CounterRow
              label={t("children")}
              value={value.children}
              min={LIMITS.children.min}
              max={LIMITS.children.max}
              onChange={(children) => onChange({ ...value, children })}
            />
            <CounterRow
              label={t("rooms")}
              value={value.rooms}
              min={LIMITS.rooms.min}
              max={LIMITS.rooms.max}
              onChange={(rooms) => onChange({ ...value, rooms })}
            />
          </div>

          <Button type="button" onClick={() => setOpen(false)} className="w-full">
            {t("done")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
