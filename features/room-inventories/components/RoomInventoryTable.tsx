"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { DataTable } from "@/components/table/DataTable";

import type { RoomInventoryItem } from "../types/room-inventory.type";
import { getRoomInventoryColumns } from "./columns";

interface RoomInventoryTableProps {
  data: RoomInventoryItem[];
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  loading: boolean;
  isBusy: boolean;
  onEdit: (inventory: RoomInventoryItem) => void;
  onDelete: (inventory: RoomInventoryItem) => void;
}

export function RoomInventoryTable({
  data,
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
  loading,
  isBusy,
  onEdit,
  onDelete,
}: RoomInventoryTableProps) {
  const t = useTranslations("common");
  const tList = useTranslations("room_inventory_list");

  const columns = useMemo(
    () =>
      getRoomInventoryColumns({
        t,
        tList,
        onEdit,
        onDelete,
        disabled: isBusy,
      }),
    [t, tList, onEdit, onDelete, isBusy]
  );

  return (
    <DataTable<RoomInventoryItem>
      columns={columns}
      data={data}
      page={page}
      limit={limit}
      total={total}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
      loading={loading}
      allowAdd={false}
      allowDelete={false}
    />
  );
}
