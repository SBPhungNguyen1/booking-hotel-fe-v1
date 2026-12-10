"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Images } from "lucide-react";

import type { HotelPublicImageItem } from "../types/public-hotel.type";
import { sortHotelImages } from "../utils/public-hotel-options";
import PublicHotelImage from "./PublicHotelImage";

interface PublicHotelGalleryProps {
  images: HotelPublicImageItem[];
  hotelName: string;
}

export default function PublicHotelGallery({
  images,
  hotelName,
}: PublicHotelGalleryProps) {
  const t = useTranslations("public_hotel");

  const sorted = useMemo(() => sortHotelImages(images), [images]);
  const thumbnailIndex = useMemo(() => {
    const index = sorted.findIndex((image) => image.is_thumbnail);
    return index >= 0 ? index : 0;
  }, [sorted]);

  const [selectedIndex, setSelectedIndex] = useState(thumbnailIndex);
  const selected = sorted[selectedIndex] ?? sorted[0];

  if (!selected) {
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md border border-[#e7e7e7] bg-[#f2f2f2] dark:border-white/10 dark:bg-white/5">
        <PublicHotelImage
          src={undefined}
          alt={t("image_alt", { name: hotelName })}
          sizes="(max-width: 1024px) 100vw, 66vw"
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md bg-[#f2f2f2] dark:bg-white/5">
        <PublicHotelImage
          key={selected.id}
          src={selected.image_url}
          alt={t("image_alt", { name: hotelName })}
          sizes="(max-width: 1024px) 100vw, 66vw"
        />

        {sorted.length > 1 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
            <Images className="h-3.5 w-3.5" />
            {selectedIndex + 1} / {sorted.length}
          </span>
        )}
      </div>

      {sorted.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {sorted.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`${t("photos")} ${index + 1}`}
              aria-pressed={index === selectedIndex}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[3px] bg-[#f2f2f2] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-[#0071c2] sm:h-20 sm:w-32 dark:bg-white/5 ${
                index === selectedIndex
                  ? "ring-2 ring-[#0071c2] ring-offset-2 dark:ring-offset-[#14181f]"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <PublicHotelImage
                src={image.image_url}
                alt={t("image_alt", { name: hotelName })}
                sizes="128px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
