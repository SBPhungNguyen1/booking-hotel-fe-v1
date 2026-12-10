"use client";

import { useTranslations } from "next-intl";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ErrorInput from "@/components/ErrorInput";

import type { HotelType } from "../types/hotel.type";
import { HOTEL_TYPE_VALUES } from "../utils/hotel-options";
import type { FieldError } from "react-hook-form";

interface HotelTypeSelectProps {
  value: string;
  onChange: (value: HotelType) => void;
  label: string;
  placeholder: string;
  error?: FieldError;
  id?: string;
}

export default function HotelTypeSelect({
  value,
  onChange,
  label,
  placeholder,
  error,
  id = "hotel-type",
}: HotelTypeSelectProps) {
  const t = useTranslations("hotel_type");

  const items = HOTEL_TYPE_VALUES.map((option) => ({
    value: option,
    label: t(option),
  }));

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>

      <Select
        id={id}
        value={value || null}
        items={items}
        onValueChange={(nextValue) =>
          onChange((nextValue ?? "HOTEL") as HotelType)
        }
      >
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent>
          {items.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <ErrorInput inputError={error} />
    </div>
  );
}
