"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import { MoreHorizontal, Pencil, Trash2, BadgeCheck } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
// Nhớ thêm `export` cho interface UserItem trong user.type.ts
import type { UserItem } from "../types/user.type";

type TFunction = ReturnType<typeof useTranslations>;

interface UserColumnsOptions {
  t: TFunction;
  onEdit: (user: UserItem) => void;
  onDelete: (user: UserItem) => void;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export const getUserColumns = ({
  t,
  onEdit,
  onDelete,
}: UserColumnsOptions): ColumnDef<typeof tableFeaturesConfig, UserItem>[] => [
  // Checkbox chọn hàng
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
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => {
          row.toggleSelected(!!value);
        }}
        aria-label="Select row"
      />
    ),
  },

  // Avatar + tên + email
  {
    id: "user",
    header: () => t("user"),
    cell: ({ row }) => {
      const user = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-[#e7e7e7]">
            <AvatarImage src={user.avatar_url ?? undefined} alt="" />
            <AvatarFallback className="bg-[#003580] text-xs font-semibold text-white">
              {getInitials(user.full_name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <div className="flex items-center gap-1 font-semibold text-[#1a1a1a] dark:text-gray-50">
              {user.full_name}
              {user.is_email_verified && (
                <BadgeCheck
                  className="h-4 w-4 text-[#0071c2]"
                  aria-label={t("verified")}
                />
              )}
            </div>
            <div className="text-xs text-[#595959] dark:text-gray-400">
              {user.email}
            </div>
          </div>
        </div>
      );
    },
  },

  {
    accessorKey: "phone",
    header: () => t("phone"),
    cell: ({ row }) =>
      row.original.phone ?? <span className="text-[#868686]">—</span>,
  },

  // Roles dạng badge xanh
  {
    id: "roles",
    header: () => t("role"),
    cell: ({ row }) => {
      const roles = row.original.roles;
      if (!roles?.length) return <span className="text-[#868686]">—</span>;

      return (
        <div className="flex flex-wrap gap-1">
          {roles.map((role) => (
            <Badge
              key={role.id}
              variant="secondary"
              className="rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#0071c2] hover:bg-[#ebf3ff] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
            >
              {role.name}
            </Badge>
          ))}
        </div>
      );
    },
  },

  // Trạng thái
  {
    accessorKey: "is_active",
    header: () => t("status"),
    cell: ({ row }) =>
      row.original.is_active ? (
        <Badge className="rounded-[3px] bg-[#e6f4e7] px-2 py-0.5 text-xs font-semibold text-[#008009] hover:bg-[#e6f4e7]">
          {t("active")}
        </Badge>
      ) : (
        <Badge className="rounded-[3px] bg-[#fde8ea] px-2 py-0.5 text-xs font-semibold text-[#d4111e] hover:bg-[#fde8ea]">
          {t("inactive")}
        </Badge>
      ),
  },

  {
    accessorKey: "created_at",
    header: () => t("created_at"),
    cell: ({ row }) => formatDate(row.original.created_at),
  },

  // Hành động
  {
    id: "actions",
    header: () => <span className="sr-only">{t("action")}</span>,
    cell: ({ row }) => {
      const user = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff]"
            aria-label={t("action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={() => onEdit(user)}>
              <Pencil className="mr-2 h-4 w-4" />
              {t("edit")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(user)}
              className="text-[#d4111e] focus:text-[#d4111e]"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {t("delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
