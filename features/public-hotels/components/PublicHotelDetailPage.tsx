"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import PublicHotelRoomsPreview from "@/features/public-rooms/components/PublicHotelRoomsPreview";
import PublicHotelReviews from "@/features/public-reviews/components/PublicHotelReviews";

import usePublicHotel from "../hooks/use-public-hotel";
import {
  buildPublicStayQuery,
  parsePublicHotelState,
} from "../utils/public-hotel-query";
import HotelSearchBar from "./HotelSearchBar";
import PublicHotelAmenities from "./PublicHotelAmenities";
import PublicHotelBookingCard from "./PublicHotelBookingCard";
import PublicHotelGallery from "./PublicHotelGallery";
import PublicHotelHeader from "./PublicHotelHeader";
import PublicHotelLocation from "./PublicHotelLocation";
import PublicHotelOverview from "./PublicHotelOverview";

export default function PublicHotelDetailPage() {
  const t = useTranslations("public_hotel");
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";
  const searchParams = useSearchParams();

  const searchParamsString = searchParams.toString();
  const stay = useMemo(
    () => parsePublicHotelState(new URLSearchParams(searchParamsString)),
    [searchParamsString]
  );

  const { usePublicHotelDetail, usePublicHotelAmenities } = usePublicHotel();

  const {
    data: hotelResponse,
    isLoading,
    isError,
  } = usePublicHotelDetail(slug, { include: "images" });

  const {
    data: amenitiesResponse,
    isLoading: amenitiesLoading,
    isError: amenitiesError,
  } = usePublicHotelAmenities(slug);

  const hotel = hotelResponse?.data;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="aspect-[16/9] w-full" />
        <div className="grid gap-2 sm:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (isError || !hotel) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="text-sm font-medium text-[#a80d18] dark:text-red-300">
            {isError ? t("load_hotel_error") : t("hotel_not_found")}
          </p>

          <Button
            nativeButton={false}
            render={<Link href="/hotels" />}
            variant="outline"
            className="mt-4 border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back_to_hotels")}
          </Button>
        </div>
      </div>
    );
  }

  // The dedicated amenities endpoint is authoritative; the detail payload's
  // embedded amenities are the fallback when it has no data.
  const amenities =
    amenitiesResponse?.data && amenitiesResponse.data.length > 0
      ? amenitiesResponse.data
      : hotel.amenities ?? [];

  const backHref = searchParamsString
    ? `/hotels?${searchParamsString}`
    : "/hotels";
  const stayQuery = buildPublicStayQuery(stay);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      {/* Compact search */}
      <HotelSearchBar
        key={[
          stay.keyword,
          stay.check_in_date ?? "",
          stay.check_out_date ?? "",
          stay.adults ?? "",
          stay.children ?? "",
          stay.rooms ?? "",
        ].join("|")}
        keyword={stay.keyword}
        checkInDate={stay.check_in_date}
        checkOutDate={stay.check_out_date}
        adults={stay.adults}
            childGuests={stay.children}
        rooms={stay.rooms}
      />

      <div className="mt-5">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("back_to_results")}
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          <PublicHotelHeader hotel={hotel} />

          <PublicHotelGallery images={hotel.images ?? []} hotelName={hotel.name} />

          <PublicHotelOverview hotel={hotel} />

          <PublicHotelRoomsPreview
            hotelId={hotel.id}
            hotelSlug={hotel.slug}
            stayQuery={stayQuery || undefined}
          />

          <PublicHotelAmenities
            amenities={amenities}
            isLoading={amenitiesLoading && amenities.length === 0}
            isError={amenitiesError && amenities.length === 0}
          />

          <PublicHotelReviews hotelId={hotel.id} />

          <PublicHotelLocation hotel={hotel} />
        </div>

        <div className="lg:sticky lg:top-20">
          <PublicHotelBookingCard
            checkInDate={stay.check_in_date}
            checkOutDate={stay.check_out_date}
            adults={stay.adults}
        childGuests={stay.children}
            rooms={stay.rooms}
          />
        </div>
      </div>
    </div>
  );
}
