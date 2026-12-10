"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import type { CategoryItem } from "../types/category.type";
import { formatDate } from "../utils/category-format";
import CategoryIcon from "./CategoryIcon";

type TFunction = ReturnType<typeof useTranslations>;

interface CategoryColumnsOptions {
  t: TFunction;
  tList: TFunction;
  onView: (category: CategoryItem) => void;
  onEdit: (category: CategoryItem) => void;
  onDelete: (category: CategoryItem) => void;
}

export const getCategoryColumns = ({
  t,
  tList,
  onView,
  onEdit,
  onDelete,
}: CategoryColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  CategoryItem
>[] => [
  {
    accessorKey: "display_order",
    header: () => tList("order"),
    cell: ({ row }) => (
      <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-[3px] bg-[#ebf3ff] px-2 text-sm font-bold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        {row.original.display_order}
      </span>
    ),
  },

  {
    id: "icon",
    header: () => tList("icon"),
    cell: ({ row }) => (
      <div
        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#dbe5f1] bg-[#f2f8fd] text-[#0071c2] dark:border-white/10 dark:bg-white/5 dark:text-[#6bb9f0]"
        title={row.original.icon}
      >
        <CategoryIcon name={row.original.icon} className="h-4 w-4" />
      </div>
    ),
  },

  {
    accessorKey: "name_en",
    header: () => tList("name_en"),
    cell: ({ row }) => (
      <span className="font-semibold text-[#1a1a1a] dark:text-gray-50">
        {row.original.name_en}
      </span>
    ),
  },

  {
    accessorKey: "name_vi",
    header: () => tList("name_vi"),
    cell: ({ row }) => (
      <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
        {row.original.name_vi}
      </span>
    ),
  },

  {
    accessorKey: "slug",
    header: () => tList("slug"),
    cell: ({ row }) => (
      <span className="rounded-[3px] bg-[#f2f8fd] px-2 py-1 font-mono text-xs font-medium text-[#003580] dark:bg-white/5 dark:text-gray-200">
        {row.original.slug}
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
      const category = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("fields.action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => onView(category)}>
              <Eye className="mr-2 h-4 w-4" />
              {t("actions.view")}
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => onEdit(category)}>
              <Pencil className="mr-2 h-4 w-4" />
              {t("actions.edit")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => onDelete(category)}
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
