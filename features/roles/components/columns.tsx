"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import { Pencil, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import type { RoleItem } from "../types/role.type";
import { tableFeaturesConfig } from "@/components/table/config/table-features";

type TFunction = ReturnType<typeof useTranslations>;

interface RoleColumnsOptions {
  t: TFunction;
  onEdit: (role: RoleItem) => void;
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export const getRoleColumns = ({
  t,
  onEdit,
}: RoleColumnsOptions): ColumnDef<typeof tableFeaturesConfig, RoleItem>[] => [
  // Role name
  {
    accessorKey: "name",
    header: () => t("fields.role"),
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20">
          <ShieldCheck className="h-5 w-5" />
        </div>

        <div className="min-w-0">
          <div className="font-semibold text-[#1a1a1a] dark:text-gray-50">
            {row.original.name}
          </div>
        </div>
      </div>
    ),
  },

  // Description
  {
    accessorKey: "description",
    header: () => t("fields.description"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {row.original.description || "—"}
      </span>
    ),
  },

  // Created at
  {
    accessorKey: "created_at",
    header: () => t("fields.created_at"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {formatDate(row.original.created_at)}
      </span>
    ),
  },

  // Actions
  {
    id: "actions",
    header: () => <span className="sr-only">{t("fields.action")}</span>,
    cell: ({ row }) => (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onEdit(row.original)}
        aria-label={t("actions.edit")}
        className="h-8 w-8 text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#0071c2]"
      >
        <Pencil className="h-4 w-4" />
      </Button>
    ),
  },
];
