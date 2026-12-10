"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import {
  Ban,
  Building2,
  CheckCircle2,
  Eye,
  MapPin,
  MoreHorizontal,
  RotateCcw,
  Star,
  XCircle,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import { formatDate } from "@/features/categories/utils/category-format";
import HotelStatusBadge from "@/features/hotels/components/HotelStatusBadge";
import type { HotelAdminItem } from "../types/admin-hotel.type";
import {
  asHotelStatus,
  canApproveHotel,
  canRejectHotel,
  canRestoreHotel,
  canSuspendHotel,
  type AdminHotelAction,
} from "../utils/admin-hotel-options";

type TFunction = ReturnType<typeof useTranslations>;

interface AdminHotelColumnsOptions {
  t: TFunction;
  tList: TFunction;
  tType: TFunction;
  onView: (hotel: HotelAdminItem) => void;
  onAction: (hotel: HotelAdminItem, action: AdminHotelAction) => void;
}

export const getAdminHotelColumns = ({
  t,
  tList,
  tType,
  onView,
  onAction,
}: AdminHotelColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  HotelAdminItem
>[] => [
  {
    id: "hotel",
    header: () => tList("hotel"),
    cell: ({ row }) => {
      const hotel = row.original;

      return (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <Building2 className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <div className="font-semibold text-[#1a1a1a] dark:text-gray-50">
              {hotel.name}
            </div>

            <div className="truncate font-mono text-xs text-[#595959] dark:text-gray-400">
              {hotel.slug}
            </div>
          </div>
        </div>
      );
    },
  },

  {
    id: "type",
    header: () => tList("hotel_type"),
    cell: ({ row }) => (
      <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
        {tType(row.original.hotel_type)}
      </span>
    ),
  },

  {
    accessorKey: "star_rating",
    header: () => tList("star_rating"),
    cell: ({ row }) => {
      const rating = row.original.star_rating;

      if (!rating) {
        return (
          <span className="text-sm text-[#868686]">
            {tList("no_star_rating")}
          </span>
        );
      }

      return (
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
          <Star className="h-4 w-4 fill-[#febb02] text-[#febb02]" />
          {rating}
        </span>
      );
    },
  },

  {
    id: "partner",
    header: () => tList("partner"),
    cell: ({ row }) => (
      <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
        {row.original.partner?.business_name ?? (
          <span className="text-[#868686]">—</span>
        )}
      </span>
    ),
  },

  {
    id: "address",
    header: () => tList("address"),
    cell: ({ row }) => (
      <span className="block max-w-56 truncate text-sm text-[#595959] dark:text-gray-400">
        {row.original.address}
      </span>
    ),
  },

  {
    id: "city",
    header: () => tList("city"),
    cell: ({ row }) => (
      <div className="flex items-start gap-1.5 text-sm text-[#1a1a1a] dark:text-gray-100">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />

        <div className="min-w-0">
          <div>{row.original.city}</div>

          <div className="text-xs text-[#595959] dark:text-gray-400">
            {row.original.district}
          </div>
        </div>
      </div>
    ),
  },

  {
    id: "status",
    header: () => tList("status"),
    cell: ({ row }) => (
      <HotelStatusBadge status={asHotelStatus(row.original.status)} />
    ),
  },

  {
    accessorKey: "created_at",
    header: () => tList("created_at"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {formatDate(row.original.created_at)}
      </span>
    ),
  },

  {
    id: "actions",
    header: () => <span className="sr-only">{t("fields.action")}</span>,
    cell: ({ row }) => {
      const hotel = row.original;
      const status = hotel.status;

      const showApprove = canApproveHotel(status);
      const showReject = canRejectHotel(status);
      const showSuspend = canSuspendHotel(status);
      const showRestore = canRestoreHotel(status);

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("fields.action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => onView(hotel)}>
              <Eye className="mr-2 h-4 w-4" />
              {t("actions.view")}
            </DropdownMenuItem>

            {(showApprove || showReject || showSuspend || showRestore) && (
              <DropdownMenuSeparator />
            )}

            {showApprove && (
              <DropdownMenuItem
                onClick={() => onAction(hotel, "approve")}
                className="text-[#008009] focus:text-[#008009]"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {t("actions.approve")}
              </DropdownMenuItem>
            )}

            {showReject && (
              <DropdownMenuItem
                onClick={() => onAction(hotel, "reject")}
                className="text-[#d4111e] focus:text-[#d4111e]"
              >
                <XCircle className="mr-2 h-4 w-4" />
                {t("actions.reject")}
              </DropdownMenuItem>
            )}

            {showSuspend && (
              <DropdownMenuItem
                onClick={() => onAction(hotel, "suspend")}
                className="text-[#b25e00] focus:text-[#b25e00]"
              >
                <Ban className="mr-2 h-4 w-4" />
                {t("actions.suspend")}
              </DropdownMenuItem>
            )}

            {showRestore && (
              <DropdownMenuItem onClick={() => onAction(hotel, "restore")}>
                <RotateCcw className="mr-2 h-4 w-4" />
                {t("actions.restore")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
