"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { HotelPublicItem } from "../types/public-hotel.type";
import {
  formatHotelLocation,
  getHotelThumbnail,
  parseStarRating,
} from "../utils/public-hotel-options";
import PublicHotelImage from "./PublicHotelImage";
import PublicHotelStars from "./PublicHotelStars";
import { cn } from "cn";

interface PublicHotelCardProps {
  hotel: HotelPublicItem;
  /** Search params (dates/guests) forwarded to the detail page. */
  detailQuery?: string;
  layout?: "horizontal" | "vertical";
}

export default function PublicHotelCard({
  hotel,
  detailQuery,
  layout = "horizontal",
}: PublicHotelCardProps) {
  const t = useTranslations("public_hotel");
  const tType = useTranslations("hotel_type");

  const thumbnail = getHotelThumbnail(hotel.images);
  const starRating = parseStarRating(hotel.star_rating);
  const location = formatHotelLocation(hotel);
  const detailHref = detailQuery
    ? `/hotels/${hotel.slug}?${detailQuery}`
    : `/hotels/${hotel.slug}`;

  const knownType = [
    "HOTEL",
    "RESORT",
    "VILLA",
    "APARTMENT",
    "HOSTEL",
    "GUESTHOUSE",
  ].includes(hotel.hotel_type);
  const isVertical = layout === "vertical";

  return (
    <article className="overflow-hidden rounded-md border border-[#e7e7e7] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_4px_16px_rgba(0,53,128,0.14)] dark:border-white/10 dark:bg-[#1c1f26]">
      <div
        className={cn(
          "flex flex-col",
          !isVertical && "sm:flex-row",
          isVertical && "h-full"
        )}
      >
        {/* Image */}
        <Link
          href={detailHref}
          className={cn(
            "relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#f2f2f2] dark:bg-white/5",
            !isVertical && "sm:aspect-auto sm:h-auto sm:w-60 lg:w-72"
          )}
          aria-label={hotel.name}
        >
          <PublicHotelImage
            src={thumbnail?.image_url}
            alt={t("image_alt", { name: hotel.name })}
            sizes={
              isVertical
                ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 260px, 300px"
            }
          />
        </Link>

        {/* Body */}
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <PublicHotelStars value={hotel.star_rating} />

                {knownType && (
                  <Badge
                    variant="secondary"
                    className="rounded-[3px] bg-[#ebf3ff] text-[#003580] hover:bg-[#ebf3ff] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
                  >
                    {tType(hotel.hotel_type)}
                  </Badge>
                )}
              </div>

              <h3 className="mt-1.5 text-lg font-bold leading-snug text-[#003580] dark:text-white">
                <Link
                  href={detailHref}
                  className="hover:text-[#0071c2] hover:underline"
                >
                  {hotel.name}
                </Link>
              </h3>

              {location && (
                <p className="mt-1 flex items-start gap-1 text-sm text-[#0071c2] dark:text-[#6bb9f0]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{location}</span>
                </p>
              )}

              {hotel.description && (
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#595959] dark:text-gray-400">
                  {hotel.description}
                </p>
              )}
            </div>

            {/* Rating */}
            <div className="flex shrink-0 flex-col items-end gap-1">
              {hotel.total_reviews > 0 ? (
                <>
                  <span className="flex h-9 min-w-9 items-center justify-center rounded-[4px] rounded-br-none bg-[#003580] px-1.5 text-sm font-bold text-white dark:bg-[#0071c2]">
                    {hotel.average_rating.toFixed(1)}
                  </span>
                  <span className="text-right text-xs text-[#595959] dark:text-gray-400">
                    {t("reviews", { count: hotel.total_reviews })}
                  </span>
                </>
              ) : (
                <span className="text-right text-xs text-[#595959] dark:text-gray-400">
                  {t("no_reviews")}
                </span>
              )}
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="text-xs text-[#595959] dark:text-gray-400">
              {starRating
                ? t("star_option", { count: starRating })
                : t("not_rated")}
            </span>

            <Button
              nativeButton={false}
              render={<Link href={detailHref} />}
              className="h-10 px-4 font-semibold"
            >
              {t("view_details")}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
