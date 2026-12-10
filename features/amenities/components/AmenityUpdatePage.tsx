"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useAmenity from "../hooks/use-amenity";
import AmenityUpdateForm from "./AmenityUpdateForm";

const AMENITIES_URI = "/admin/amenities";

export default function AmenityUpdatePage() {
  const t = useTranslations("index");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const amenityId = params.id;

  const { useAmenityDetail } = useAmenity();

  const { data: amenityResponse, isLoading, isError } =
    useAmenityDetail(amenityId);

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (isError || !amenityResponse?.data) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-destructive">
          {t("amenity_form.load_amenity_error")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(AMENITIES_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("amenity_form.back_to_amenities")}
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
          onClick={() => router.push(AMENITIES_URI)}
          className="shrink-0"
          aria-label={t("amenity_form.back_to_amenities")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("amenity_form.update.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("amenity_form.update.subtitle")}
          </p>
        </div>
      </div>

      {/* Only render after amenity detail is available */}
      <AmenityUpdateForm amenity={amenityResponse.data} />
    </div>
  );
}
