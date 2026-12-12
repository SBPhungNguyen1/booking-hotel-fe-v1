"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ImageOff } from "lucide-react";

interface PublicHotelImageProps {
  src: string | undefined;
  alt: string;
  sizes?: string;
  className?: string;
  /** Overrides the default "no photo" label (e.g. for room images). */
  fallbackLabel?: string;
}

export default function PublicHotelImage({
  src,
  alt,
  sizes = "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw",
  className = "object-cover",
  fallbackLabel,
}: PublicHotelImageProps) {
  const t = useTranslations("public_hotel");
  const [failed, setFailed] = useState(false);

  const isValidUrl = useMemo(() => {
    if (!src) return false;
    try {
      new URL(src);
      return true;
    } catch {
      return false;
    }
  }, [src]);

  if (!src || !isValidUrl || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#f2f2f2] text-[#8a8a8a] dark:bg-white/5 dark:text-gray-400">
        <ImageOff className="h-7 w-7" />
        <span className="px-2 text-center text-xs">
          {fallbackLabel ?? t("no_image")}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
