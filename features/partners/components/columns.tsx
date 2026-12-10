"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import {
  BadgeCheck,
  Building2,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import type { PartnerItem } from "../types/partner.type";
import { formatDate, getInitials } from "../utils/partner-format";

type TFunction = ReturnType<typeof useTranslations>;

interface PartnerColumnsOptions {
  t: TFunction;
  tList: TFunction;
  onView: (partner: PartnerItem) => void;
  onEdit: (partner: PartnerItem) => void;
  onDelete: (partner: PartnerItem) => void;
}

export const getPartnerColumns = ({
  t,
  tList,
  onView,
  onEdit,
  onDelete,
}: PartnerColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  PartnerItem
>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={
          table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
        }
        onCheckedChange={(value) => {
          table.toggleAllPageRowsSelected(!!value);
        }}
        aria-label={t("table.select_all")}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => {
          row.toggleSelected(!!value);
        }}
        aria-label={t("table.select_row")}
      />
    ),
  },

  {
    id: "business",
    header: () => tList("business"),
    cell: ({ row }) => {
      const partner = row.original;

      return (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <Building2 className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <div className="font-semibold text-[#1a1a1a] dark:text-gray-50">
              {partner.business_name}
            </div>
          </div>
        </div>
      );
    },
  },

  {
    id: "owner",
    header: () => tList("owner"),
    cell: ({ row }) => {
      const owner = row.original.user;

      if (!owner) {
        return <span className="text-[#868686]">—</span>;
      }

      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-[#e7e7e7] dark:border-white/10">
            <AvatarImage src={owner.avatar_url ?? undefined} alt="" />
            <AvatarFallback className="bg-[#003580] text-xs font-semibold text-white">
              {getInitials(owner.full_name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <div className="flex items-center gap-1 font-semibold text-[#1a1a1a] dark:text-gray-50">
              {owner.full_name}
              {owner.is_email_verified && (
                <BadgeCheck
                  className="h-4 w-4 text-[#0071c2]"
                  aria-label={t("status.verified")}
                />
              )}
            </div>
            <div className="truncate text-xs text-[#595959] dark:text-gray-400">
              {owner.email}
            </div>
          </div>
        </div>
      );
    },
  },

  {
    accessorKey: "business_phone",
    header: () => tList("business_phone"),
    cell: ({ row }) => (
      <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
        {row.original.business_phone || (
          <span className="text-[#868686]">—</span>
        )}
      </span>
    ),
  },

  {
    accessorKey: "business_email",
    header: () => tList("business_email"),
    cell: ({ row }) => (
      <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
        {row.original.business_email || (
          <span className="text-[#868686]">—</span>
        )}
      </span>
    ),
  },

  {
    accessorKey: "tax_code",
    header: () => tList("tax_code"),
    cell: ({ row }) => (
      <span className="rounded-[3px] bg-[#f2f8fd] px-2 py-1 font-mono text-xs font-semibold text-[#003580] dark:bg-white/5 dark:text-gray-200">
        {row.original.tax_code || "—"}
      </span>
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
      const partner = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("fields.action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => onView(partner)}>
              <Eye className="mr-2 h-4 w-4" />
              {t("actions.view")}
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => onEdit(partner)}>
              <Pencil className="mr-2 h-4 w-4" />
              {t("actions.edit")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => onDelete(partner)}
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
