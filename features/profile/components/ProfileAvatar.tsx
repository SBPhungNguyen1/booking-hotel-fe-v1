"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ImagePlus, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ProfileAvatarProps {
  src: string | null | undefined;
  name: string;
  size?: "sm" | "md" | "lg";
  onUpload?: () => void;
  onRemove?: () => void;
  uploading?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<string, { container: string; fallback: string }> = {
  sm: { container: "h-16 w-16", fallback: "h-7 w-7 text-[#6b7280]" },
  md: { container: "h-20 w-20", fallback: "h-9 w-9 text-[#6b7280]" },
  lg: { container: "h-32 w-32", fallback: "h-12 w-12 text-[#6b7280]" },
};

export function ProfileAvatar({
  src,
  name,
  size = "md",
  onUpload,
  onRemove,
  uploading,
  className,
}: ProfileAvatarProps) {
  const t = useTranslations("profile");
  const sizeClass = SIZE_CLASSES[size];
  const hasImage = Boolean(src);

  return (
    <div className={cn("relative inline-block", className)}>
      <div className={cn("relative overflow-hidden rounded-full border", sizeClass.container)}>
        {hasImage ? (
          <Image
            src={src as string}
            alt={t("avatar_alt", { name })}
            fill
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <ImagePlus className={sizeClass.fallback} />
          </div>
        )}
        {hasImage && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-background text-foreground shadow-sm ring-1 ring-border hover:bg-accent transition-colors"
            aria-label={t("avatar_remove")}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {onUpload && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={onUpload}
          className="mt-2 shrink-0"
        >
          {uploading ? t("avatar_uploading") : t("avatar_choose")}
        </Button>
      )}
    </div>
  );
}
