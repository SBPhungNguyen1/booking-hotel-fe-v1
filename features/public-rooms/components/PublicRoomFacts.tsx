"use client";

import { useTranslations } from "next-intl";
import {
  Baby,
  BedDouble,
  DoorOpen,
  Maximize2,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { PublicRoomItem } from "../types/public-room.type";
import { formatRoomSize, getRoomBedType } from "../utils/public-room-options";

type PublicRoomFactSource = Pick<
  PublicRoomItem,
  "max_adults" | "max_children" | "bed_type" | "room_size" | "total_rooms"
>;

interface PublicRoomFactsProps {
  room: PublicRoomFactSource;
  variant?: "compact" | "default";
  className?: string;
}

interface FactDefinition {
  key: string;
  icon: LucideIcon;
  label: string;
  value: string;
}

export default function PublicRoomFacts({
  room,
  variant = "default",
  className = "",
}: PublicRoomFactsProps) {
  const t = useTranslations("public_room");

  const facts: FactDefinition[] = [
    {
      key: "max_adults",
      icon: Users,
      label: t("max_adults"),
      value: String(room.max_adults),
    },
    {
      key: "max_children",
      icon: Baby,
      label: t("max_children"),
      value: String(room.max_children),
    },
    {
      key: "bed_type",
      icon: BedDouble,
      label: t("bed_type"),
      value: getRoomBedType(room.bed_type) || t("not_available"),
    },
    {
      key: "room_size",
      icon: Maximize2,
      label: t("room_size"),
      value: formatRoomSize(room.room_size) || t("not_available"),
    },
    {
      key: "total_rooms",
      icon: DoorOpen,
      label: t("total_rooms"),
      value: String(room.total_rooms),
    },
  ];

  if (variant === "compact") {
    return (
      <ul
        className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#595959] dark:text-gray-400 ${className}`}
      >
        {facts.map((fact) => {
          const Icon = fact.icon;

          return (
            <li
              key={fact.key}
              title={fact.label}
              className="inline-flex min-w-0 items-center gap-1.5"
            >
              <Icon className="h-4 w-4 shrink-0 text-[#0071c2] dark:text-[#6bb9f0]" />
              <span className="sr-only">{fact.label}: </span>
              <span className="truncate font-medium text-[#262626] dark:text-gray-200">
                {fact.value}
              </span>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <dl
      className={`grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}
    >
      {facts.map((fact) => {
        const Icon = fact.icon;

        return (
          <div key={fact.key} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                {fact.label}
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
                {fact.value}
              </dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
}
