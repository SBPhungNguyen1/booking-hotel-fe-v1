"use client";

import type { ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  Baby,
  BedDouble,
  CalendarDays,
  CalendarPlus,
  DoorOpen,
  History,
  Maximize2,
  Tag,
  Users,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import useRoom from "@/features/rooms/hooks/use-room";
import { RoomImagesManager } from "@/features/room-images/components/RoomImagesManager";

const ROOMS_URI = (hotelId: string) => `/partner/hotels/${hotelId}/rooms`;

const INVENTORIES_URI = (hotelId: string, roomId: string) =>
  `/partner/hotels/${hotelId}/rooms/${roomId}/inventories`;

interface DetailFieldProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}

function DetailField({ icon, label, value }: DetailFieldProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        {icon}
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wide text-[#595959] dark:text-gray-400">
          {label}
        </dt>
        <dd className="mt-1 break-words text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
          {value}
        </dd>
      </div>
    </div>
  );
}

export default function PartnerRoomDetailPage() {
  const t = useTranslations("room_detail");
  const tc = useTranslations("common");
  const router = useRouter();
  const params = useParams<{ id: string; roomId: string }>();
  const hotelId = params.id;
  const roomId = params.roomId;

  const { useRoomDetail } = useRoom();
  const {
    data: roomResponse,
    isLoading,
    isError,
  } = useRoomDetail(hotelId, roomId);

  const room = roomResponse?.data;

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">
          {t("load_error")}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(ROOMS_URI(hotelId))}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back_to_rooms")}
        </Button>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">{t("not_found")}</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(ROOMS_URI(hotelId))}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back_to_rooms")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(ROOMS_URI(hotelId))}
            className="shrink-0"
            aria-label={t("back_to_rooms")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
                {room.name}
              </h1>
              <Badge
                variant={room.is_active ? "default" : "secondary"}
                className={`rounded-[3px] px-2 py-0.5 text-xs font-semibold ${
                  room.is_active
                    ? "bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
                    : "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/10 dark:text-red-300"
                }`}
              >
                {room.is_active ? tc("status.active") : tc("status.inactive")}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("subtitle")}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(INVENTORIES_URI(hotelId, roomId))}
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
        >
          <CalendarDays className="mr-2 h-4 w-4" />
          {t("manage_inventories")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            {t("information")}
          </h2>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <DetailField
              icon={<Tag className="h-4 w-4" />}
              label={t("name")}
              value={room.name}
            />
            <DetailField
              icon={<BedDouble className="h-4 w-4" />}
              label={t("bed_type")}
              value={room.bed_type}
            />
            <DetailField
              icon={<Users className="h-4 w-4" />}
              label={t("max_adults")}
              value={<span className="font-mono">{room.max_adults}</span>}
            />
            <DetailField
              icon={<Baby className="h-4 w-4" />}
              label={t("max_children")}
              value={<span className="font-mono">{room.max_children}</span>}
            />
            <DetailField
              icon={<Maximize2 className="h-4 w-4" />}
              label={t("room_size")}
              value={<span className="font-mono">{room.room_size}m²</span>}
            />
            <DetailField
              icon={<DoorOpen className="h-4 w-4" />}
              label={t("total_rooms")}
              value={<span className="font-mono">{room.total_rooms}</span>}
            />
            <DetailField
              icon={<Wallet className="h-4 w-4" />}
              label={t("base_price")}
              value={
                <span className="font-mono">
                  {room.base_price} {room.currency}
                </span>
              }
            />
            <DetailField
              icon={<CalendarPlus className="h-4 w-4" />}
              label={t("created_at")}
              value={room.created_at}
            />
            <DetailField
              icon={<History className="h-4 w-4" />}
              label={t("updated_at")}
              value={room.updated_at}
            />
          </dl>
        </section>

        <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            {t("images")}
          </h2>
          <RoomImagesManager hotelId={hotelId} roomId={roomId} />
        </section>
      </div>
    </div>
  );
}
