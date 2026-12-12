"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, BedDouble, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import usePublicRoom from "../hooks/use-public-room";
import { PublicRoomQuery } from "../types/public-room.type";
import PublicRoomCard from "./PublicRoomCard";
import PublicRoomListSkeleton from "./PublicRoomListSkeleton";

interface PublicHotelRoomsPreviewProps {
  hotelId: string;
  hotelSlug: string;
  /** Stay dates/guests kept when navigating to the room listing and detail. */
  stayQuery?: string;
}

export default function PublicHotelRoomsPreview({
  hotelId,
  hotelSlug,
  stayQuery,
}: PublicHotelRoomsPreviewProps) {
  const t = useTranslations("public_room");
  const tc = useTranslations("common");

  const previewQuery = useMemo(() => {
    const query = new PublicRoomQuery();
    query.page = 1;
    query.limit = 3;
    query.sort_by = "created_at";
    query.sort_order = "DESC";
    query.is_active = true;
    return query;
  }, []);

  const { usePublicRoomList } = usePublicRoom();
  const { data, isLoading, isError, refetch } = usePublicRoomList(
    hotelId,
    previewQuery
  );

  const rooms = data?.data?.items ?? [];
  const roomsHref = stayQuery
    ? `/hotels/${hotelSlug}/rooms?${stayQuery}`
    : `/hotels/${hotelSlug}/rooms`;

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
            <BedDouble className="h-5 w-5 text-[#0071c2]" />
            {t("rooms_title")}
          </h2>
          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("rooms_subtitle")}
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href={roomsHref} />}
          variant="outline"
          size="sm"
          className="shrink-0 border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
        >
          {t("view_all_rooms")}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="mt-5">
        {isLoading ? (
          <PublicRoomListSkeleton count={2} />
        ) : isError ? (
          <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
            <span>{t("load_error")}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>
          </div>
        ) : rooms.length === 0 ? (
          <p className="rounded-md border border-dashed border-[#b8d2f0] bg-[#f8fbff] px-4 py-8 text-center text-sm text-[#595959] dark:border-white/15 dark:bg-white/5 dark:text-gray-400">
            {t("no_rooms_description")}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {rooms.map((room) => (
              <PublicRoomCard
                key={room.id}
                room={room}
                hotelSlug={hotelSlug}
                detailQuery={stayQuery || undefined}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
