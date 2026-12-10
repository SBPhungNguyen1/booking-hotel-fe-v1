import { useTranslations } from "next-intl";
import { MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { HotelPublicDetailData } from "../types/public-hotel.type";
import { formatHotelLocation, parseStarRating } from "../utils/public-hotel-options";
import PublicHotelStars from "./PublicHotelStars";

const KNOWN_HOTEL_TYPES = [
  "HOTEL",
  "RESORT",
  "VILLA",
  "APARTMENT",
  "HOSTEL",
  "GUESTHOUSE",
];

export default function PublicHotelHeader({
  hotel,
}: {
  hotel: HotelPublicDetailData;
}) {
  const t = useTranslations("public_hotel");
  const tType = useTranslations("hotel_type");

  const location = formatHotelLocation(hotel);
  const starRating = parseStarRating(hotel.star_rating);
  const knownType = KNOWN_HOTEL_TYPES.includes(hotel.hotel_type);

  return (
    <header className="min-w-0">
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

        {starRating && (
          <span className="text-sm text-[#595959] dark:text-gray-400">
            {t("star_option", { count: starRating })}
          </span>
        )}
      </div>

      <h1 className="mt-2 text-2xl font-bold leading-tight text-[#003580] dark:text-white sm:text-3xl">
        {hotel.name}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {location && (
          <p className="flex items-start gap-1.5 text-sm font-medium text-[#0071c2] dark:text-[#6bb9f0]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{location}</span>
          </p>
        )}

        {hotel.total_reviews > 0 ? (
          <p className="flex items-center gap-2 text-sm text-[#595959] dark:text-gray-400">
            <span className="flex h-7 min-w-7 items-center justify-center rounded-[4px] rounded-br-none bg-[#003580] px-1 text-xs font-bold text-white dark:bg-[#0071c2]">
              {hotel.average_rating.toFixed(1)}
            </span>
            {t("reviews", { count: hotel.total_reviews })}
          </p>
        ) : (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("no_reviews")}
          </p>
        )}
      </div>
    </header>
  );
}
