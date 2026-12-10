"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, ChevronDown, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";

import CategoryIcon from "@/features/categories/components/CategoryIcon";
import { CATEGORY_ICON_OPTIONS } from "@/features/categories/utils/category-icons";
import type { FieldError } from "react-hook-form";

interface AmenityIconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
  error?: FieldError;
}

export default function AmenityIconPicker({
  value,
  onChange,
  error,
}: AmenityIconPickerProps) {
  const t = useTranslations("index");

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return CATEGORY_ICON_OPTIONS;

    return CATEGORY_ICON_OPTIONS.filter((option) =>
      option.name.toLowerCase().includes(keyword)
    );
  }, [search]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      setSearch("");
    }
  };

  const handleSelect = (iconName: string) => {
    onChange(iconName);
    handleOpenChange(false);
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor="amenity-icon">{t("amenity_form.icon")}</Label>

      <Button
        id="amenity-icon"
        type="button"
        variant="outline"
        onClick={() => handleOpenChange(true)}
        className="h-11 w-full justify-between px-3 font-normal"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={!!error}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <CategoryIcon name={value} className="h-4 w-4" />
          </span>

          <span
            className={
              value
                ? "truncate font-medium"
                : "truncate text-[#595959] dark:text-gray-400"
            }
          >
            {value || t("amenity_form.icon_picker.trigger_placeholder")}
          </span>
        </span>

        <ChevronDown className="h-4 w-4 shrink-0 text-[#595959] dark:text-gray-400" />
      </Button>

      <p className="text-xs text-[#595959] dark:text-gray-400">
        {t("amenity_form.icon_hint")}
      </p>

      <ErrorInput inputError={error} />

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-xl rounded-md">
          <DialogHeader>
            <DialogTitle className="text-[#003580] dark:text-white">
              {t("amenity_form.icon_picker.title")}
            </DialogTitle>

            <DialogDescription>
              {t("amenity_form.icon_picker.description")}
            </DialogDescription>
          </DialogHeader>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959] dark:text-gray-400" />

            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("amenity_form.icon_picker.search_placeholder")}
              className="pl-9"
              autoFocus
            />
          </div>

          {/* Icon grid */}
          {filteredOptions.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#595959] dark:text-gray-400">
              {t("amenity_form.icon_picker.empty")}
            </p>
          ) : (
            <div className="grid max-h-[320px] grid-cols-4 gap-2 overflow-y-auto p-1 sm:grid-cols-6 md:grid-cols-8">
              {filteredOptions.map((option) => {
                const isSelected = option.name === value;

                return (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => handleSelect(option.name)}
                    title={option.name}
                    aria-label={option.name}
                    aria-pressed={isSelected}
                    className={
                      isSelected
                        ? "relative flex flex-col items-center gap-1 rounded-[3px] border border-[#0071c2] bg-[#ebf3ff] px-1 py-2 text-[#003580] outline-none focus-visible:ring-2 focus-visible:ring-[#0071c2]/30 dark:border-[#6bb9f0] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
                        : "relative flex flex-col items-center gap-1 rounded-[3px] border border-[#e7e7e7] bg-white px-1 py-2 text-[#595959] outline-none transition-colors hover:border-[#0071c2] hover:bg-[#f2f8fd] hover:text-[#0071c2] focus-visible:ring-2 focus-visible:ring-[#0071c2]/30 dark:border-white/10 dark:bg-[#1c1f26] dark:text-gray-300 dark:hover:bg-white/5"
                    }
                  >
                    <CategoryIcon name={option.name} className="h-5 w-5" />

                    <span className="w-full truncate text-[10px] leading-tight">
                      {option.name}
                    </span>

                    {isSelected && (
                      <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#0071c2] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
