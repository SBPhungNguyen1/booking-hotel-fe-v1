"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Baby,
  BedDouble,
  DoorOpen,
  Minus,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

import type { PublicRoomItem } from "@/features/public-rooms/types/public-room.type";
import { formatRoomPrice } from "@/features/public-rooms/utils/public-room-options";

export interface AvailabilityRoomSelection {
  quantity: number;
  adults: number;
  children: number;
}

interface AvailabilityRoomTypeSelectorProps {
  rooms: PublicRoomItem[];
  selected: Record<string, AvailabilityRoomSelection>;
  onToggle: (roomId: string, checked: boolean) => void;
  onChange: (
    roomId: string,
    field: keyof AvailabilityRoomSelection,
    value: number
  ) => void;
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
}

const MAX_GUESTS = 10;

export default function AvailabilityRoomTypeSelector({
  rooms,
  selected,
  onToggle,
  onChange,
  isLoading,
  isError,
  onRetry,
}: AvailabilityRoomTypeSelectorProps) {
  const t = useTranslations("public_room_availability");
  const tc = useTranslations("common");

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {isError && (
        <div className="flex flex-col gap-2 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-3 text-xs text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span>{t("room_types_load_error")}</span>
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
            >
              <RefreshCw className="mr-2 h-3.5 w-3.5" />
              {tc("actions.retry")}
            </Button>
          )}
        </div>
      )}

      {rooms.length === 0 ? (
        <p className="rounded-md border border-dashed border-[#b8d2f0] bg-[#f8fbff] px-4 py-6 text-center text-sm text-[#595959] dark:border-white/15 dark:bg-white/5 dark:text-gray-400">
          {t("room_types_empty")}
        </p>
      ) : (
        <ul className="max-h-[26rem] space-y-2 overflow-y-auto pr-1">
          {rooms.map((room) => {
            const isSelected = Boolean(selected[room.id]);
            const selection = selected[room.id];
            const price = formatRoomPrice(room.base_price, room.currency);

            return (
              <li
                key={room.id}
                className={`rounded-md border p-3 transition-colors ${
                  isSelected
                    ? "border-[#0071c2] bg-[#f8fbff] dark:border-[#0071c2] dark:bg-[#0071c2]/10"
                    : "border-[#e7e7e7] bg-white dark:border-white/10 dark:bg-[#1c1f26]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`availability-room-${room.id}`}
                    checked={isSelected}
                    onCheckedChange={(checked) =>
                      onToggle(room.id, checked === true)
                    }
                    className="mt-0.5"
                  />

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`availability-room-${room.id}`}
                      className="cursor-pointer text-sm font-semibold text-[#003580] dark:text-white"
                    >
                      {room.name}
                    </label>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#595959] dark:text-gray-400">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#0071c2]" />
                        {t("max_adults_value", { count: room.max_adults })}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Baby className="h-3.5 w-3.5 text-[#0071c2]" />
                        {t("max_children_value", { count: room.max_children })}
                      </span>
                      {price && (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-[#0071c2]" />
                          {t("from_price_per_night", { price })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {isSelected && selection && (
                  <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#dbe5f1] pt-3 dark:border-white/10 sm:grid-cols-3">
                    <CounterField
                      label={t("quantity")}
                      icon={<DoorOpen className="h-3.5 w-3.5" />}
                      value={selection.quantity}
                      min={1}
                      max={MAX_GUESTS}
                      onChange={(value) =>
                        onChange(room.id, "quantity", value)
                      }
                    />
                    <CounterField
                      label={t("adults")}
                      icon={<Users className="h-3.5 w-3.5" />}
                      value={selection.adults}
                      min={1}
                      max={MAX_GUESTS}
                      onChange={(value) => onChange(room.id, "adults", value)}
                    />
                    <CounterField
                      label={t("children")}
                      icon={<Baby className="h-3.5 w-3.5" />}
                      value={selection.children}
                      min={0}
                      max={MAX_GUESTS}
                      onChange={(value) => onChange(room.id, "children", value)}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function CounterField({
  label,
  icon,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  icon: ReactNode;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="rounded-[3px] border border-[#dbe5f1] bg-white px-2.5 py-2 dark:border-white/10 dark:bg-[#14181f]">
      <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
        {icon}
        {label}
      </span>

      <div className="mt-1.5 flex items-center justify-between gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`${label} -`}
          className="rounded-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] disabled:border-[#d1d9e6] disabled:text-gray-400"
        >
          <Minus className="h-3 w-3" />
        </Button>

        <span
          className="w-5 text-center text-sm font-semibold text-[#1a1a1a] dark:text-gray-100"
          aria-live="polite"
        >
          {value}
        </span>

        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label={`${label} +`}
          className="rounded-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] disabled:border-[#d1d9e6] disabled:text-gray-400"
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
