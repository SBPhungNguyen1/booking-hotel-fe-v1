"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import {
  CheckCircle2,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import type { CancellationPolicyItem } from "../types/cancellation.type";
import { formatCancellationDate } from "../utils/cancellation-format";

type TFunction = ReturnType<typeof useTranslations>;

interface CancellationPolicyColumnsOptions {
  t: TFunction;
  tList: TFunction;
  onView: (policy: CancellationPolicyItem) => void;
  onEdit: (policy: CancellationPolicyItem) => void;
  onActivate: (policy: CancellationPolicyItem) => void;
  onDelete: (policy: CancellationPolicyItem) => void;
}

export const getCancellationPolicyColumns = ({
  t,
  tList,
  onView,
  onEdit,
  onActivate,
  onDelete,
}: CancellationPolicyColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  CancellationPolicyItem
>[] => [
  {
    accessorKey: "name",
    header: () => tList("name"),
    cell: ({ row }) => (
      <span className="font-semibold text-[#1a1a1a] dark:text-gray-50">
        {row.original.name}
      </span>
    ),
  },

  {
    accessorKey: "description",
    header: () => tList("description"),
    cell: ({ row }) => (
      <span className="block max-w-[22rem] truncate text-sm text-[#595959] dark:text-gray-400">
        {row.original.description}
      </span>
    ),
  },

  {
    accessorKey: "is_active",
    header: () => tList("status"),
    cell: ({ row }) =>
      row.original.is_active ? (
        <Badge className="rounded-[3px] bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
          {t("status.active")}
        </Badge>
      ) : (
        <Badge
          variant="secondary"
          className="rounded-[3px] bg-[#f0f0f0] px-2 py-0.5 text-xs font-semibold text-[#595959] dark:bg-white/10 dark:text-gray-300"
        >
          {t("status.inactive")}
        </Badge>
      ),
  },

  {
    id: "rules",
    header: () => tList("rules_count"),
    cell: ({ row }) => (
      <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-[3px] bg-[#ebf3ff] px-2 text-sm font-bold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        {row.original.rules?.length ?? 0}
      </span>
    ),
  },

  {
    accessorKey: "updated_at",
    header: () => tList("updated_at"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {formatCancellationDate(row.original.updated_at)}
      </span>
    ),
  },

  {
    id: "actions",
    header: () => <span className="sr-only">{t("fields.action")}</span>,
    cell: ({ row }) => {
      const policy = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("fields.action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => onView(policy)}>
              <Eye className="mr-2 h-4 w-4" />
              {t("actions.view")}
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => onEdit(policy)}>
              <Pencil className="mr-2 h-4 w-4" />
              {t("actions.edit")}
            </DropdownMenuItem>

            {!policy.is_active && (
              <DropdownMenuItem onClick={() => onActivate(policy)}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {tList("activate")}
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => onDelete(policy)}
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
