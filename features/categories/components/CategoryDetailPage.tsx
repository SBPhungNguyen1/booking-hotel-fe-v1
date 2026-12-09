"use client";

import type { ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  CalendarDays,
  Hash,
  Languages,
  Link2,
  Pencil,
  Tags,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useCategory from "../hooks/use-category";
import { formatDateTime } from "../utils/category-format";
import CategoryIcon from "./CategoryIcon";

const CATEGORIES_URI = "/admin/categories";

interface DetailFieldProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}

function DetailField({ icon, label, value }: DetailFieldProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        {icon}
      </div>

      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wide text-[#595959] dark:text-gray-400">
          {label}
        </dt>
        <dd className="mt-1 break-words text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
          {value}
        </dd>
      </div>
    </div>
  );
}

export default function CategoryDetailPage() {
  const t = useTranslations("index");
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const categoryId = params.id;

  const { useCategoryDetail } = useCategory();
  const { data: categoryResponse, isLoading, isError } =
    useCategoryDetail(categoryId);

  const category = categoryResponse?.data;

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">
          {t("category_detail.load_error")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(CATEGORIES_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("category_detail.back_to_categories")}
        </Button>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">
          {t("category_detail.not_found")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(CATEGORIES_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("category_detail.back_to_categories")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(CATEGORIES_URI)}
            className="shrink-0"
            aria-label={t("category_detail.back_to_categories")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
                {category.name_en}
              </h1>

              <Badge
                variant="secondary"
                className="rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
              >
                {category.name_vi}
              </Badge>
            </div>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("category_detail.subtitle")}
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => router.push(`${CATEGORIES_URI}/${category.id}/edit`)}
          className="w-fit bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          <Pencil className="mr-2 h-4 w-4" />
          {t("category_detail.edit")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* Category information */}
        <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <Tags className="h-5 w-5" />
            {t("category_detail.information")}
          </h2>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <DetailField
              icon={<Languages className="h-4 w-4" />}
              label={t("category_detail.name_en")}
              value={category.name_en}
            />

            <DetailField
              icon={<Languages className="h-4 w-4" />}
              label={t("category_detail.name_vi")}
              value={category.name_vi}
            />

            <DetailField
              icon={<Link2 className="h-4 w-4" />}
              label={t("category_detail.slug")}
              value={
                <span className="rounded-[3px] bg-[#f2f8fd] px-2 py-1 font-mono text-xs font-medium text-[#003580] dark:bg-white/5 dark:text-gray-200">
                  {category.slug}
                </span>
              }
            />

            <DetailField
              icon={<Hash className="h-4 w-4" />}
              label={t("category_detail.display_order")}
              value={
                <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-[3px] bg-[#ebf3ff] px-2 text-sm font-bold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                  {category.display_order}
                </span>
              }
            />

            <DetailField
              icon={<CalendarDays className="h-4 w-4" />}
              label={t("category_detail.created_at")}
              value={formatDateTime(category.created_at)}
            />

            <DetailField
              icon={<CalendarDays className="h-4 w-4" />}
              label={t("category_detail.updated_at")}
              value={formatDateTime(category.updated_at)}
            />
          </dl>
        </section>

        {/* Icon preview */}
        <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            {t("category_detail.icon")}
          </h2>

          <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-[#d1d9e6] bg-[#f8faff] p-8 dark:border-white/15 dark:bg-white/5">
            <div className="flex h-16 w-16 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
              <CategoryIcon name={category.icon} className="h-8 w-8" />
            </div>

            <span className="break-all text-center font-mono text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {category.icon}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
