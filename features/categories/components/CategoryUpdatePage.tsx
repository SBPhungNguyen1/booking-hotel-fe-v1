"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useCategory from "../hooks/use-category";
import CategoryUpdateForm from "./CategoryUpdateForm";

const CATEGORIES_URI = "/admin/categories";

export default function CategoryUpdatePage() {
  const t = useTranslations("index");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const categoryId = params.id;

  const { useCategoryDetail } = useCategory();

  const { data: categoryResponse, isLoading, isError } =
    useCategoryDetail(categoryId);

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (isError || !categoryResponse?.data) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-destructive">
          {t("category_form.load_category_error")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(CATEGORIES_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("category_form.back_to_categories")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(CATEGORIES_URI)}
          className="shrink-0"
          aria-label={t("category_form.back_to_categories")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("category_form.update.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("category_form.update.subtitle")}
          </p>
        </div>
      </div>

      {/* Only render after category detail is available */}
      <CategoryUpdateForm category={categoryResponse.data} />
    </div>
  );
}
