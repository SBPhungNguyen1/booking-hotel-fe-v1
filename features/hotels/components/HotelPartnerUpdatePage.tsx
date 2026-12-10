"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useHotel from "../hooks/use-hotel";
import HotelPartnerUpdateForm from "./HotelPartnerUpdateForm";

const MY_HOTELS_URI = "/partner/hotels";

export default function HotelPartnerUpdatePage() {
  const t = useTranslations("hotel_form");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const hotelId = params.id;

  const { useHotelPartnerDetail } = useHotel();

  const { data: hotelResponse, isLoading, isError } =
    useHotelPartnerDetail(hotelId);

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (isError || !hotelResponse?.data) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-destructive">{t("load_hotel_error")}</p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(MY_HOTELS_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back_to_hotels")}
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
          onClick={() => router.push(`${MY_HOTELS_URI}/${hotelId}`)}
          className="shrink-0"
          aria-label={t("back_to_hotels")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("update.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("update.subtitle")}
          </p>
        </div>
      </div>

      {/* Only render after hotel detail is available */}
      <HotelPartnerUpdateForm hotel={hotelResponse.data} />
    </div>
  );
}
