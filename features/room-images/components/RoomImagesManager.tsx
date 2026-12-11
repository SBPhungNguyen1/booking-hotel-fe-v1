"use client";

import { useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Images,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";
import { showErrorToast } from "@/utils/show-error-toast";

import useRoomImage from "@/features/room-images/hooks/use-room-image";
import useMedia from "@/features/media/hooks/use-media";
import type { RoomImageItem } from "@/features/room-images/types/room-image.type";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function RoomImagePreview({ src, alt }: { src: string; alt: string }) {
  const t = useTranslations("room_images");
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
        <Images className="h-7 w-7" />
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

export function RoomImagesManager({
  hotelId,
  roomId,
}: {
  hotelId: string;
  roomId: string;
}) {
  const t = useTranslations("room_images");
  const tc = useTranslations("common");

  const {
    useRoomImageList,
    useRoomImageCreate,
    useRoomImageDelete,
    useRoomImageReorder,
  } = useRoomImage();
  const { data, isLoading, isError, refetch } = useRoomImageList(
    hotelId,
    roomId
  );
  const images = useMemo(
    () =>
      [...(data?.data ?? [])].sort(
        (a: RoomImageItem, b: RoomImageItem) =>
          a.display_order - b.display_order
      ),
    [data?.data]
  );

  const { useImageUpload } = useMedia();
  const { mutateAsync: uploadImage, isPending: isUploading } = useImageUpload();
  const { mutateAsync: createImage, isPending: isCreating } =
    useRoomImageCreate();
  const { mutateAsync: deleteImage, isPending: isDeleting } =
    useRoomImageDelete();
  const { mutateAsync: reorderImages, isPending: isReordering } =
    useRoomImageReorder();

  const [ordered, setOrdered] = useState<RoomImageItem[] | null>(null);
  const list = ordered ?? images;

  const isUploadingImage = isUploading || isCreating;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoomImageItem | null>(null);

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
      setOrdered(null);
      const uploadResponse = await uploadImage({ file, purpose: "ROOM_IMAGE" });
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
        images.reduce((max, img) => Math.max(max, img.display_order), -1) + 1;
      await createImage({
        hotelId,
        roomId,
        data: { image_url: imageUrl, display_order: nextDisplayOrder },
      });
      toast.add({
        type: "success",
        description: t("upload_success"),
        priority: "high",
      });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteImage({ hotelId, roomId, imageId: deleteTarget.id });
      toast.add({
        type: "success",
        description: t("delete_success"),
        priority: "high",
      });
      setDeleteTarget(null);
      setOrdered(null);
    } catch (error) {
      showErrorToast(error);
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const arr = [...list];
    const ni = index + dir;
    if (ni < 0 || ni >= arr.length) return;
    [arr[index], arr[ni]] = [arr[ni], arr[index]];
    setOrdered(arr);
  };

  const saveOrder = async () => {
    if (!ordered) return;
    try {
      await reorderImages({
        hotelId,
        roomId,
        data: {
          items: ordered.map((img, i) => ({ id: img.id, display_order: i })),
        },
      });
      setOrdered(null);
      toast.add({
        type: "success",
        description: t("save_success"),
        priority: "high",
      });
      refetch();
    } catch (error) {
      showErrorToast(error);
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

  if (isError) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">
          {t("load_error")}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          {tc("actions.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
              {t("title")}
            </h1>
            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("description")}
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
            onChange={handleFileChange}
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
            {list.map((img) => {
              const idx = list.indexOf(img);
              return (
                <div
                  key={img.id}
                  className="overflow-hidden rounded-md border border-[#e7e7e7] bg-white shadow-sm dark:border-white/10 dark:bg-[#1c1f26]"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#f2f2f2] dark:bg-white/5">
                    <RoomImagePreview
                      src={img.image_url}
                      alt={t("image_alt")}
                    />
                    {idx === 0 && (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-[3px] bg-[#008009] px-2 py-1 text-xs font-semibold text-white shadow-sm">
                        <span className="mr-1">{t("primary_badge")}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={idx === 0 || isReordering}
                        onClick={() => move(idx, -1)}
                        className="min-w-0"
                        aria-label={t("move_up")}
                      >
                        <ChevronLeft />
                        <span className="sr-only">{t("move_up")}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={idx === list.length - 1 || isReordering}
                        onClick={() => move(idx, 1)}
                        className="min-w-0"
                        aria-label={t("move_down")}
                      >
                        <ChevronRight />
                        <span className="sr-only">{t("move_down")}</span>
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={isDeleting}
                      onClick={() => setDeleteTarget(img)}
                      aria-label={t("delete_action")}
                      className="min-w-0"
                    >
                      {t("delete_action")}
                    </Button>
                  </div>
                </div>
              );
            })}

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

      {ordered && (
        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            onClick={saveOrder}
            disabled={isReordering}
            variant="outline"
          >
            {t("save_order")}
          </Button>
        </div>
      )}

      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("delete_title")}
        description={t("delete_description")}
      />
    </div>
  );
}

export default RoomImagesManager;
