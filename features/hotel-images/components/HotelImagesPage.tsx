"use client";

import { useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ImagePlus,
  Images,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import useHotel from "@/features/hotels/hooks/use-hotel";
import useMedia from "@/features/media/hooks/use-media";

import {
  useCreateHotelImage,
  useDeleteHotelImage,
  useSetHotelImageThumbnail,
} from "../hooks/use-hotel-image";
import type { HotelImageItem } from "../types/hotel-image.type";
import HotelImageCard from "./HotelImageCard";

const MY_HOTELS_URI = "/partner/hotels";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function HotelImagesPage() {
  const t = useTranslations("hotel_images");
  const tc = useTranslations("common");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const hotelId = params.id;

  const { useHotelPartnerDetail } = useHotel();

  const {
    data: hotelResponse,
    isLoading,
    isError,
    refetch,
  } = useHotelPartnerDetail(hotelId);

  const hotel = hotelResponse?.data;

  const images = useMemo(
    () =>
      [...(hotel?.images ?? [])].sort(
        (a, b) => a.display_order - b.display_order
      ),
    [hotel?.images]
  );

  const { useImageUpload } = useMedia();
  const { mutateAsync: uploadImage, isPending: isUploading } = useImageUpload();

  const { mutateAsync: createImage, isPending: isCreating } =
    useCreateHotelImage();
  const { mutateAsync: deleteImage, isPending: isDeleting } =
    useDeleteHotelImage();
  const {
    mutateAsync: setThumbnail,
    isPending: isSettingThumbnail,
    variables: thumbnailVariables,
  } = useSetHotelImageThumbnail();

  const isUploadingImage = isUploading || isCreating;
  const thumbnailPendingId = isSettingThumbnail
    ? thumbnailVariables?.imageId
    : undefined;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<HotelImageItem | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || isUploadingImage) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.add({
        type: "error",
        description: t("invalid_type"),
        priority: "high",
      });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.add({
        type: "error",
        description: t("max_size"),
        priority: "high",
      });
      return;
    }

    try {
      const uploadResponse = await uploadImage({
        file,
        purpose: "HOTEL_IMAGE",
      });

      const imageUrl = uploadResponse.data.data.url;

      if (!imageUrl) {
        toast.add({
          type: "error",
          description: t("upload_error"),
          priority: "high",
        });
        return;
      }

      const nextDisplayOrder =
        images.reduce(
          (max, image) => Math.max(max, image.display_order),
          -1
        ) + 1;
      const hasThumbnail = images.some((image) => image.is_thumbnail);

      // Uploading only stores the file in the media service. The URL must then
      // be attached to the hotel through the hotel images endpoint.
      await createImage({
        hotelId,
        data: {
          image_url: imageUrl,
          is_thumbnail: !hasThumbnail,
          display_order: nextDisplayOrder,
        },
      });

      toast.add({
        type: "success",
        description: t("upload_success"),
        priority: "high",
      });
    } catch {
      // The mutation hooks already surface the API error through the shared toast.
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteImage({ hotelId, imageId: deleteTarget.id });

      toast.add({
        type: "success",
        description: t("delete_success"),
        priority: "high",
      });

      setDeleteTarget(null);
    } catch {
      // The mutation hook already surfaces the API error; keep the dialog open.
    }
  };

  const handleSetThumbnail = async (image: HotelImageItem) => {
    if (image.is_thumbnail || isSettingThumbnail) return;

    try {
      await setThumbnail({ hotelId, imageId: image.id });

      toast.add({
        type: "success",
        description: t("thumbnail_success"),
        priority: "high",
      });
    } catch {
      // The mutation hook already surfaces the API error.
    }
  };

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (isError || !hotel) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-destructive">{t("load_error")}</p>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(MY_HOTELS_URI)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back_to_hotels")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(`${MY_HOTELS_URI}/${hotel.id}`)}
            className="shrink-0"
            aria-label={t("back_to_hotel")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
              {t("title")}
            </h1>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {hotel.name}
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={isUploadingImage}
            className="hidden"
            onChange={(event) => void handleFileChange(event)}
          />

          <Button
            type="button"
            disabled={isUploadingImage}
            onClick={() => fileInputRef.current?.click()}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isUploadingImage ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="mr-2 h-4 w-4" />
            )}
            {isUploading
              ? t("uploading")
              : isCreating
                ? t("adding")
                : t("add_action")}
          </Button>
        </div>
      </div>

      {/* Gallery */}
      <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              <Images className="h-5 w-5" />
              {t("current_title")}
            </h2>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("current_description", { count: images.length })}
            </p>
          </div>

          <p className="text-xs text-[#595959] dark:text-gray-400">
            {t("upload_hint")}
          </p>
        </div>

        {images.length === 0 && !isUploadingImage ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
              <Images className="h-7 w-7" />
            </span>

            <div>
              <p className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
                {t("empty_title")}
              </p>
              <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
                {t("empty")}
              </p>
            </div>

            <Button
              type="button"
              disabled={isUploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              <ImagePlus className="mr-2 h-4 w-4" />
              {t("add_action")}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <HotelImageCard
                key={image.id}
                image={image}
                thumbnailPendingId={thumbnailPendingId}
                isDeleting={isDeleting}
                onSetThumbnail={(target) => void handleSetThumbnail(target)}
                onDelete={setDeleteTarget}
              />
            ))}

            {isUploadingImage && (
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[#d1d9e6] bg-[#f2f8fd] text-[#0071c2] dark:border-white/15 dark:bg-white/5 dark:text-[#6bb9f0]">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="text-sm font-medium">
                  {isUploading ? t("uploading") : t("adding")}
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("delete_title")}
        description={
          deleteTarget?.is_thumbnail
            ? `${t("delete_description")} ${t("delete_thumbnail_note")}`
            : t("delete_description")
        }
      />
    </div>
  );
}
