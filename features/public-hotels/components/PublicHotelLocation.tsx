import { useTranslations } from "next-intl";
import { ExternalLink, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { HotelPublicDetailData } from "../types/public-hotel.type";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
        {label}
      </dt>
      <dd className="break-words text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
        {value}
      </dd>
    </div>
  );
}

export default function PublicHotelLocation({
  hotel,
}: {
  hotel: HotelPublicDetailData;
}) {
  const t = useTranslations("public_hotel");

  const latitude = Number(hotel.latitude);
  const longitude = Number(hotel.longitude);
  const hasCoordinates =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    !!hotel.latitude &&
    !!hotel.longitude;

  const mapHref = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
    : null;

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#1c1f26]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
          <MapPin className="h-5 w-5 text-[#0071c2]" />
          {t("location")}
        </h2>

        {mapHref && (
          <Button
            nativeButton={false}
            render={<a href={mapHref} target="_blank" rel="noopener noreferrer" />}
            variant="outline"
            size="sm"
            className="gap-1.5 border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
          >
            {t("view_on_map")}
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <InfoRow label={t("address")} value={hotel.address} />
        </div>
        {hotel.ward && <InfoRow label={t("ward")} value={hotel.ward} />}
        <InfoRow label={t("district")} value={hotel.district} />
        <InfoRow label={t("city")} value={hotel.city} />
        <InfoRow label={t("country")} value={hotel.country} />
      </dl>
    </section>
  );
}
