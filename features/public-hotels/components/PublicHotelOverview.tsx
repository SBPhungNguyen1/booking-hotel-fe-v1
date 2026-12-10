import { useTranslations } from "next-intl";
import { Building2, Clock, Star } from "lucide-react";

import type { HotelPublicDetailData } from "../types/public-hotel.type";
import { parseStarRating } from "../utils/public-hotel-options";

function Fact({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
        {label}
      </dt>
      <dd className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
        {value}
      </dd>
    </div>
  );
}

export default function PublicHotelOverview({
  hotel,
}: {
  hotel: HotelPublicDetailData;
}) {
  const t = useTranslations("public_hotel");
  const tType = useTranslations("hotel_type");

  const starRating = parseStarRating(hotel.star_rating);
  const knownType = [
    "HOTEL",
    "RESORT",
    "VILLA",
    "APARTMENT",
    "HOSTEL",
    "GUESTHOUSE",
  ].includes(hotel.hotel_type);

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#1c1f26]">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <Building2 className="h-5 w-5 text-[#0071c2]" />
        {t("description")}
      </h2>

      {hotel.description?.trim() ? (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#262626] dark:text-gray-200">
          {hotel.description}
        </p>
      ) : (
        <p className="mt-3 text-sm text-[#595959] dark:text-gray-400">
          {t("no_description")}
        </p>
      )}

      <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#e7e7e7] pt-5 sm:grid-cols-3 dark:border-white/10">
        <Fact
          label={t("filter_type")}
          value={knownType ? tType(hotel.hotel_type) : hotel.hotel_type}
        />

        <Fact
          label={t("filter_star_rating")}
          value={
            starRating ? (
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-[#febb02] text-[#febb02]" />
                {t("star_option", { count: starRating })}
              </span>
            ) : (
              t("not_rated")
            )
          }
        />

        <Fact
          label={t("stay_times")}
          value={
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#0071c2]" />
                {t("check_in_time")}: {hotel.check_in_time || "—"}
              </span>
              <span>
                {t("check_out_time")}: {hotel.check_out_time || "—"}
              </span>
            </span>
          }
        />
      </dl>
    </section>
  );
}
