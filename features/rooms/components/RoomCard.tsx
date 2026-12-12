"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { RoomPartnerItem } from "@/features/rooms/types/room.type";
import { useParams, useRouter } from "next/navigation";

interface RoomCardProps {
  room: RoomPartnerItem;
  listT: ReturnType<typeof useTranslations>;
  tc: ReturnType<typeof useTranslations>;
  onEdit: (room: RoomPartnerItem) => void;
  onManage: (room: RoomPartnerItem) => void;
  onActivate: (roomId: string) => void;
  onDeactivate: (roomId: string) => void;
  onDelete: (room: RoomPartnerItem) => void;
  isPending: boolean;
  deletingId: string | null;
  togglingId: string | null;
}

const INVENTORIES_URI = (hotelId: string, roomId: string) =>
  `/partner/hotels/${hotelId}/rooms/${roomId}/inventories`;

export function RoomCard({
  room,
  listT,
  tc,
  onEdit,
  onManage,
  onActivate,
  onDeactivate,
  onDelete,
  isPending,
  deletingId,
  togglingId,
}: RoomCardProps) {
  const t = useTranslations("room_detail");
  const router = useRouter();

  const params = useParams<{ id: string }>();
  const hotelId = params.id;

  const thumb = room.images?.[0]?.image_url;
  const isActive = room.is_active;
  const isDisabled =
    isPending || deletingId === room.id || togglingId === room.id;

  const handleActivate = () => {
    onActivate(room.id);
  };

  const handleDeactivate = () => {
    onDeactivate(room.id);
  };

  return (
    <article className="overflow-hidden rounded-xl border border-[#e7e7e7] bg-white shadow-sm dark:border-white/10 dark:bg-[#1c1f26] transition-colors hover:border-[#0071c2] dark:hover:border-blue-500/30">
      <div className="relative aspect-[16/9] w-full bg-[#f2f2f2] dark:bg-white/5 overflow-hidden">
        {thumb ? (
          <Image
            src={thumb}
            alt={listT("image_alt")}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#8a8a8a] dark:text-gray-400">
            <MoreHorizontal className="h-8 w-8" />
          </div>
        )}
        <Badge
          variant={isActive ? "default" : "secondary"}
          className={`absolute left-2 top-2 rounded-[3px] px-2 py-1 text-xs font-semibold ${
            isActive
              ? "bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
              : "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/10 dark:text-red-300"
          }`}
        >
          {isActive ? listT("active") : listT("inactive")}
        </Badge>
      </div>

      <div className="p-4">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-[#1a1a1a] dark:text-gray-100">
              {room.name}
            </h3>
            <p className="text-sm text-[#595959] dark:text-gray-400">
              {room.description}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#595959] dark:text-gray-400">
              {listT("bed_type")}
            </span>
            <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {room.bed_type}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#595959] dark:text-gray-400">
              {listT("max_adults")}
            </span>
            <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {room.max_adults}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#595959] dark:text-gray-400">
              {listT("max_children")}
            </span>
            <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {room.max_children}
            </span>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-xs font-medium text-[#595959] dark:text-gray-400">
              {listT("room_size")}
            </span>
            <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {room.room_size}m²
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#595959] dark:text-gray-400">
              {listT("total_rooms")}
            </span>
            <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {room.total_rooms}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#595959] dark:text-gray-400">
              {listT("base_price")}
            </span>
            <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {room.base_price} {room.currency}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isDisabled}
            onClick={() => onManage(room)}
            className="w-full sm:w-auto"
          >
            {listT("manage")}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isDisabled}
                className="w-full sm:w-auto"
              >
                <MoreHorizontal className="mr-2 h-4 w-4" />
                {tc("actions.more")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-44">
              <DropdownMenuItem
                onClick={() => router.push(INVENTORIES_URI(hotelId, room.id))}
                disabled={isDisabled}
              >
                {t("manage_inventories")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onEdit(room)}
                disabled={isDisabled}
              >
                {listT("edit")}
              </DropdownMenuItem>
              {isActive ? (
                <DropdownMenuItem
                  onClick={handleDeactivate}
                  disabled={isDisabled}
                >
                  {listT("deactivate")}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={handleActivate}
                  disabled={isDisabled}
                >
                  {listT("activate")}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => onDelete(room)}
                disabled={isDisabled}
                variant="destructive"
              >
                {listT("delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </article>
  );
}
