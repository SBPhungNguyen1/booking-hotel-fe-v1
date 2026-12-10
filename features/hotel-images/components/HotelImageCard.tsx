"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check, ImageOff, Loader2, Star, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { HotelImageItem } from "../types/hotel-image.type";

interface HotelImageCardProps {
  image: HotelImageItem;
  thumbnailPendingId?: string;
  isDeleting: boolean;
  onSetThumbnail: (image: HotelImageItem) => void;
  onDelete: (image: HotelImageItem) => void;
}

function HotelImagePreview({ src, alt }: { src: string; alt: string }) {
  const t = useTranslations("hotel_images");
  const [failed, setFailed] = useState(false);

  const isValidUrl = useMemo(() => {
    try {
      new URL(src);
      return true;
    } catch {
      return false;
    }
  }, [src]);

  if (!isValidUrl || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#8a8a8a] dark:text-gray-400">
        <ImageOff className="h-7 w-7" />
        <span className="text-xs">{t("invalid_image")}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function HotelImageCard({
  image,
  thumbnailPendingId,
  isDeleting,
  onSetThumbnail,
  onDelete,
}: HotelImageCardProps) {
  const t = useTranslations("hotel_images");

  const isThisThumbnailPending = thumbnailPendingId === image.id;
  const isThumbnailBusy = Boolean(thumbnailPendingId);
  const actionsDisabled = isDeleting || isThumbnailBusy;

  return (
    <article className="overflow-hidden rounded-md border border-[#e7e7e7] bg-white shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
      <div className="relative aspect-[4/3] w-full bg-[#f2f2f2] dark:bg-white/5">
        <HotelImagePreview src={image.image_url} alt={t("image_alt")} />

        {image.is_thumbnail && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-[3px] bg-[#008009] px-2 py-1 text-xs font-semibold text-white shadow-sm">
            <Check className="h-3.5 w-3.5" />
            {t("thumbnail_badge")}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 p-3">
        <Button
          type="button"
          variant={image.is_thumbnail ? "secondary" : "outline"}
          size="sm"
          disabled={image.is_thumbnail || actionsDisabled}
          onClick={() => onSetThumbnail(image)}
          className="min-w-0"
        >
          {isThisThumbnailPending ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
          ) : image.is_thumbnail ? (
            <Check className="mr-1.5 h-4 w-4" />
          ) : (
            <Star className="mr-1.5 h-4 w-4" />
          )}

          <span className="truncate">
            {isThisThumbnailPending
              ? t("thumbnail_pending")
              : image.is_thumbnail
                ? t("current_thumbnail")
                : t("set_thumbnail")}
          </span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={actionsDisabled}
          onClick={() => onDelete(image)}
          aria-label={t("delete_action")}
          title={t("delete_action")}
          className="shrink-0 text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </article>
  );
}
