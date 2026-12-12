"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";

import type { RoomInventoryItem } from "../types/room-inventory.type";
import {
  formatInventoryDate,
  formatInventoryPrice,
  getAvailableRooms,
} from "../utils/room-inventory-format";

type TFunction = ReturnType<typeof useTranslations>;

interface RoomInventoryColumnsOptions {
  t: TFunction;
  tList: TFunction;
  onEdit: (inventory: RoomInventoryItem) => void;
  onDelete: (inventory: RoomInventoryItem) => void;
  disabled?: boolean;
}

export const getRoomInventoryColumns = ({
  t,
  tList,
  onEdit,
  onDelete,
  disabled = false,
}: RoomInventoryColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  RoomInventoryItem
>[] => [
  {
    accessorKey: "date",
    header: () => tList("date"),
    cell: ({ row }) => (
      <span className="font-mono text-sm font-semibold text-[#1a1a1a] dark:text-gray-50">
        {formatInventoryDate(row.original.date)}
      </span>
    ),
  },

  {
    accessorKey: "total_rooms",
    header: () => tList("total_rooms"),
    cell: ({ row }) => (
      <span className="font-mono text-sm text-[#1a1a1a] dark:text-gray-100">
        {row.original.total_rooms}
      </span>
    ),
  },

  {
    accessorKey: "reserved_rooms",
    header: () => tList("reserved_rooms"),
    cell: ({ row }) => (
      <span className="font-mono text-sm text-[#1a1a1a] dark:text-gray-100">
        {row.original.reserved_rooms}
      </span>
    ),
  },

  {
    id: "available_rooms",
    header: () => tList("available_rooms"),
    cell: ({ row }) => {
      const available = getAvailableRooms(row.original);

      return (
        <span
          className={`font-mono text-sm font-semibold ${
            available > 0
              ? "text-[#008009] dark:text-emerald-300"
              : "text-[#d4111e] dark:text-red-300"
          }`}
        >
          {available}
        </span>
      );
    },
  },

  {
    accessorKey: "price_per_night",
    header: () => tList("price_per_night"),
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
        {formatInventoryPrice(
          row.original.price_per_night,
          row.original.currency
        )}
      </span>
    ),
  },

  {
    id: "status",
    header: () => tList("status"),
    cell: ({ row }) => {
      const isClosed = row.original.is_closed;

      return (
        <Badge
          className={`rounded-[3px] px-2 py-0.5 text-xs font-semibold ${
            isClosed
              ? "bg-[#f3c2c6] text-[#a80d18] dark:bg-red-500/10 dark:text-red-300"
              : "bg-[#e6f4ea] text-[#008009] dark:bg-emerald-500/10 dark:text-emerald-300"
          }`}
        >
          {isClosed ? tList("closed") : tList("available")}
        </Badge>
      );
    },
  },

  {
    id: "actions",
    header: () => <span className="sr-only">{t("fields.action")}</span>,
    cell: ({ row }) => {
      const inventory = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-white/10"
            aria-label={t("fields.action")}
            disabled={disabled}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={() => onEdit(inventory)}
              disabled={disabled}
            >
              <Pencil className="mr-2 h-4 w-4" />
              {t("actions.edit")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => onDelete(inventory)}
              disabled={disabled}
              className="text-[#d4111e] focus:text-[#d4111e]"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {t("actions.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
