"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronRight, Images } from "lucide-react";

import PublicHotelImage from "@/features/public-hotels/components/PublicHotelImage";

import type { PublicRoomItem } from "../types/public-room.type";
import {
  formatRoomPrice,
  sortRoomImages,
} from "../utils/public-room-options";
import PublicRoomFacts from "./PublicRoomFacts";

interface PublicRoomCardProps {
  room: PublicRoomItem;
  hotelSlug: string;
  /** Search params forwarded to the room detail page (stay + listing state). */
  detailQuery?: string;
}

export default function PublicRoomCard({
  room,
  hotelSlug,
  detailQuery,
}: PublicRoomCardProps) {
  const t = useTranslations("public_room");

  const images = sortRoomImages(room.images);
  const thumbnail = images[0];
  const detailHref = detailQuery
    ? `/hotels/${hotelSlug}/rooms/${room.id}?${detailQuery}`
    : `/hotels/${hotelSlug}/rooms/${room.id}`;

  const price = formatRoomPrice(room.base_price, room.currency);
  const hasDescription = !!room.description?.trim();

  return (
    <article className="group h-full overflow-hidden rounded-md border border-[#e7e7e7] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_4px_16px_rgba(0,53,128,0.14)] dark:border-white/10 dark:bg-[#1c1f26]">
      <Link
        href={detailHref}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071c2] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#14181f]"
        aria-label={room.name}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f2f2f2] dark:bg-white/5">
          <PublicHotelImage
            src={thumbnail?.image_url}
            alt={t("image_alt", { name: room.name })}
            fallbackLabel={t("no_image")}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />

          {images.length > 1 && (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
              <Images className="h-3.5 w-3.5" />
              {images.length}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="text-lg font-bold leading-snug text-[#003580] group-hover:text-[#0071c2] dark:text-white dark:group-hover:text-[#6bb9f0]">
            {room.name}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#595959] dark:text-gray-400">
            {hasDescription ? room.description : t("no_description")}
          </p>

          <PublicRoomFacts room={room} variant="compact" className="mt-3" />

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#e7e7e7] pt-3 dark:border-white/10">
            <div className="min-w-0">
              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("from_price")}
              </p>
              <p className="truncate text-base font-bold text-[#1a1a1a] dark:text-gray-50">
                {price || t("not_available")}
              </p>
              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("per_night")}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#0071c2] group-hover:text-[#003580] dark:text-[#6bb9f0] dark:group-hover:text-white">
              {t("view_room")}
              <ChevronRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
