"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw, Search } from "lucide-react";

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
import { Separator } from "@/components/ui/separator";

import {
  hasActivePublicRoomFilters,
  type PublicRoomSearchState,
} from "../utils/public-room-query";

const MAX_ADULT_OPTIONS = [1, 2, 3, 4, 5, 6] as const;
const MAX_CHILD_OPTIONS = [1, 2, 3, 4] as const;
const ANY_VALUE = "any";

interface PublicRoomFilterProps {
  state: PublicRoomSearchState;
  onUpdate: (overrides: Partial<PublicRoomSearchState>) => void;
  onClear: () => void;
  idPrefix?: string;
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 py-4 first:pt-0 last:pb-0">
      <h3 className="text-sm font-bold text-[#262626] dark:text-gray-50">
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function PublicRoomFilter({
  state,
  onUpdate,
  onClear,
  idPrefix = "public-room-filters",
}: PublicRoomFilterProps) {
  const t = useTranslations("public_room");

  // Text filters are applied on demand so typing does not refetch the list
  // on every keystroke. The parent remounts this component when the URL
  // changes, keeping the local inputs in sync with back/forward navigation.
  const [keyword, setKeyword] = useState(state.keyword);
  const [bedType, setBedType] = useState(state.bed_type);

  const hasActiveFilters = hasActivePublicRoomFilters(state);

  const applyTextFilters = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();

    onUpdate({
      keyword: keyword.trim(),
      bed_type: bedType.trim(),
      page: 1,
    });
  };

  const selectAdultCapacity = (value: string | null) => {
    onUpdate({
      max_adults:
        !value || value === ANY_VALUE ? undefined : Number(value),
      page: 1,
    });
  };

  const selectChildCapacity = (value: string | null) => {
    onUpdate({
      max_children:
        !value || value === ANY_VALUE ? undefined : Number(value),
      page: 1,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#003580] dark:text-white">
          {t("filters_title")}
        </h2>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!hasActiveFilters}
          onClick={onClear}
          className="gap-1 text-[#0071c2] hover:bg-[#f0f6ff] hover:text-[#003580] disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("clear_filters")}
        </Button>
      </div>

      <Separator className="mt-3" />

      <form onSubmit={applyTextFilters} noValidate>
        <FilterSection title={t("filter_keyword")}>
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-keyword`} className="sr-only">
              {t("filter_keyword")}
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959] dark:text-gray-400" />
              <Input
                id={`${idPrefix}-keyword`}
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder={t("keyword_placeholder")}
                className="h-10 pl-9"
              />
            </div>
          </div>
        </FilterSection>

        <Separator />

        <FilterSection title={t("filter_bed_type")}>
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-bed-type`} className="sr-only">
              {t("filter_bed_type")}
            </Label>
            <Input
              id={`${idPrefix}-bed-type`}
              value={bedType}
              onChange={(event) => setBedType(event.target.value)}
              placeholder={t("bed_type_placeholder")}
              className="h-10"
            />
          </div>

          <Button
            type="submit"
            variant="outline"
            className="h-10 w-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            {t("apply")}
          </Button>
        </FilterSection>
      </form>

      <Separator />

      <FilterSection title={t("filter_capacity")}>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label
              htmlFor={`${idPrefix}-max-adults`}
              className="text-xs font-medium text-[#595959] dark:text-gray-400"
            >
              {t("filter_max_adults")}
            </Label>
            <Select
              value={
                state.max_adults !== undefined
                  ? String(state.max_adults)
                  : ANY_VALUE
              }
              onValueChange={selectAdultCapacity}
            >
              <SelectTrigger id={`${idPrefix}-max-adults`} className="h-10">
                <SelectValue>
                  {state.max_adults !== undefined
                    ? t("adults_option", { count: state.max_adults })
                    : t("any")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY_VALUE}>{t("any")}</SelectItem>
                {MAX_ADULT_OPTIONS.map((count) => (
                  <SelectItem key={count} value={String(count)}>
                    {t("adults_option", { count })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor={`${idPrefix}-max-children`}
              className="text-xs font-medium text-[#595959] dark:text-gray-400"
            >
              {t("filter_max_children")}
            </Label>
            <Select
              value={
                state.max_children !== undefined
                  ? String(state.max_children)
                  : ANY_VALUE
              }
              onValueChange={selectChildCapacity}
            >
              <SelectTrigger id={`${idPrefix}-max-children`} className="h-10">
                <SelectValue>
                  {state.max_children !== undefined
                    ? t("children_option", { count: state.max_children })
                    : t("any")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY_VALUE}>{t("any")}</SelectItem>
                {MAX_CHILD_OPTIONS.map((count) => (
                  <SelectItem key={count} value={String(count)}>
                    {t("children_option", { count })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </FilterSection>

      <Separator />

      <p className="pt-4 text-xs leading-relaxed text-[#595959] dark:text-gray-400">
        {t("active_only_note")}
      </p>
    </div>
  );
}
