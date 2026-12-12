"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarDays,
  Info,
  RefreshCw,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { ApiError } from "@/lib/errors";

import usePublicHotel from "@/features/public-hotels/hooks/use-public-hotel";
import {
  buildPublicStayQuery,
  parsePublicHotelState,
} from "@/features/public-hotels/utils/public-hotel-query";
import RoomAvailabilitySection from "@/features/room-availability/components/RoomAvailabilitySection";
import ActiveCancellationPolicy from "@/features/cancellations/components/ActiveCancellationPolicy";

import usePublicRoom from "../hooks/use-public-room";
import { formatRoomPrice } from "../utils/public-room-options";
import PublicRoomFacts from "./PublicRoomFacts";
import PublicRoomGallery from "./PublicRoomGallery";

export default function PublicRoomDetailPage() {
  const t = useTranslations("public_room");
  const tHotel = useTranslations("public_hotel");

  const routeParams = useParams<{ slug: string; roomId: string }>();
  const hotelSlug = routeParams.slug ?? "";
  const roomId = routeParams.roomId ?? "";

  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const hotelStayState = useMemo(
    () => parsePublicHotelState(new URLSearchParams(searchParamsString)),
    [searchParamsString]
  );

  const stayQuery = buildPublicStayQuery(hotelStayState);
  const hotelHref = stayQuery
    ? `/hotels/${hotelSlug}?${stayQuery}`
    : `/hotels/${hotelSlug}`;
  const roomsHref = searchParamsString
    ? `/hotels/${hotelSlug}/rooms?${searchParamsString}`
    : `/hotels/${hotelSlug}/rooms`;

  const { usePublicHotelDetail } = usePublicHotel();
  const {
    data: hotelResponse,
    isLoading: hotelLoading,
    isError: hotelError,
    refetch: refetchHotel,
  } = usePublicHotelDetail(hotelSlug, { include: "images" });

  const hotel = hotelResponse?.data;

  const { usePublicRoomDetail } = usePublicRoom();
  const {
    data: roomResponse,
    isLoading: roomLoading,
    isError: roomIsError,
    error: roomError,
    refetch: refetchRoom,
  } = usePublicRoomDetail(hotel?.id ?? "", roomId);

  const room = roomResponse?.data;

  if (hotelLoading || (!!hotel && roomLoading)) {
    return <PublicRoomDetailSkeleton />;
  }

  if (hotelError || !hotel) {
    return (
      <RoomDetailErrorState
        message={hotelError ? t("hotel_load_error") : t("hotel_not_found")}
        onRetry={hotelError ? () => void refetchHotel() : undefined}
        href="/hotels"
        backLabel={t("back_to_hotels")}
      />
    );
  }

  if (roomIsError || !room) {
    const notFound =
      roomError instanceof ApiError && roomError.statusCode === 404;

    return (
      <RoomDetailErrorState
        message={notFound ? t("not_found") : t("load_error")}
        onRetry={!notFound ? () => void refetchRoom() : undefined}
        href={roomsHref}
        backLabel={t("back_to_rooms")}
      />
    );
  }

  const price = formatRoomPrice(room.base_price, room.currency);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              render={<Link href="/hotels" />}
              className="text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
            >
              {tHotel("nav_hotels")}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              render={<Link href={hotelHref} />}
              className="max-w-56 truncate text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
            >
              {hotel.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              render={<Link href={roomsHref} />}
              className="text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
            >
              {t("rooms_title")}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="max-w-56 truncate text-[#595959] dark:text-gray-400">
              {room.name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          nativeButton={false}
          render={<Link href={roomsHref} />}
          variant="outline"
          size="icon"
          aria-label={t("back_to_rooms")}
          title={t("back_to_rooms")}
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="break-words text-2xl font-bold leading-tight text-[#003580] dark:text-white sm:text-3xl">
              {room.name}
            </h1>
            <Badge
              variant="secondary"
              className="rounded-[3px] bg-[#ebf3ff] text-[#003580] hover:bg-[#ebf3ff] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
            >
              {t("room_type")}
            </Badge>
          </div>

          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[#595959] dark:text-gray-400">
            <Building2 className="h-4 w-4 text-[#0071c2] dark:text-[#6bb9f0]" />
            <Link
              href={hotelHref}
              className="font-medium text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
            >
              {hotel.name}
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <PublicRoomGallery images={room.images ?? []} roomName={room.name} />

          <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
              <BedDouble className="h-5 w-5 text-[#0071c2]" />
              {t("description")}
            </h2>

            {room.description?.trim() ? (
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#262626] dark:text-gray-200">
                {room.description}
              </p>
            ) : (
              <p className="mt-3 text-sm text-[#595959] dark:text-gray-400">
                {t("no_description")}
              </p>
            )}
          </section>

          <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
              <Wallet className="h-5 w-5 text-[#0071c2]" />
              {t("information")}
            </h2>

            <PublicRoomFacts room={room} className="mt-5" />
          </section>

          <ActiveCancellationPolicy />

          <RoomAvailabilitySection
            key={room.id}
            hotelId={hotel.id}
            hotelName={hotel.name}
            room={room}
            initialCheckInDate={hotelStayState.check_in_date}
            initialCheckOutDate={hotelStayState.check_out_date}
            initialRooms={hotelStayState.rooms}
            initialAdults={hotelStayState.adults}
            initialChildren={hotelStayState.children}
          />
        </div>

        <aside className="lg:sticky lg:top-20">
          <div className="rounded-md border border-[#b8d2f0] bg-white p-4 shadow-[0_2px_8px_rgba(0,53,128,0.10)] dark:border-white/15 dark:bg-[#1c1f26]">
            <h2 className="text-base font-bold text-[#003580] dark:text-white">
              {t("price_title")}
            </h2>

            <div className="mt-3">
              <p className="text-2xl font-bold text-[#1a1a1a] dark:text-gray-50">
                {price || t("not_available")}
              </p>
              <p className="mt-0.5 text-xs text-[#595959] dark:text-gray-400">
                {t("per_night")}
              </p>
              {room.currency && (
                <p className="mt-1 text-xs text-[#595959] dark:text-gray-400">
                  {t("currency_label")}: {room.currency}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-[3px] bg-[#fff8e6] p-3 text-xs leading-relaxed text-[#7a5b00] dark:bg-[#febb02]/10 dark:text-[#ffd873]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{t("booking_hint")}</p>
            </div>

            <Button
              nativeButton={false}
              render={<a href="#room-availability" />}
              className="mt-4 w-full bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              {t("check_availability")}
            </Button>

            <Button
              type="button"
              disabled
              aria-disabled="true"
              className="mt-2 w-full"
            >
              {t("booking_unavailable")}
            </Button>

            <Button
              nativeButton={false}
              render={<Link href={roomsHref} />}
              variant="outline"
              className="mt-2 w-full border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              {t("back_to_rooms")}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

interface RoomDetailErrorStateProps {
  message: string;
  onRetry?: () => void;
  href: string;
  backLabel: string;
}

function RoomDetailErrorState({
  message,
  onRetry,
  href,
  backLabel,
}: RoomDetailErrorStateProps) {
  const t = useTranslations("public_room");
  const tc = useTranslations("common");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
        <p className="flex items-center justify-center gap-2 text-sm font-medium text-[#a80d18] dark:text-red-300">
          <AlertTriangle className="h-4 w-4" />
          {message}
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {onRetry && (
            <Button type="button" variant="outline" onClick={onRetry}>
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>
          )}

          <Button
            nativeButton={false}
            render={<Link href={href} />}
            variant="outline"
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {backLabel || t("back_to_rooms")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function PublicRoomDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <Skeleton className="h-4 w-64" />
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11 shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-80 max-w-full" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Skeleton className="aspect-[16/9] w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  );
}
