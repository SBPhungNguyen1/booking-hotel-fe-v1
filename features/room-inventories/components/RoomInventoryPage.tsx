"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Filter,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import useRoom from "@/features/rooms/hooks/use-room";
import useRoomInventory from "@/features/room-inventories/hooks/use-room-inventory";
import type {
  RoomInventoryItem,
  RoomInventoryQuery,
} from "@/features/room-inventories/types/room-inventory.type";
import { formatInventoryDate } from "@/features/room-inventories/utils/room-inventory-format";

import { RoomInventoryCreateDialog } from "./RoomInventoryCreateDialog";
import { RoomInventoryTable } from "./RoomInventoryTable";
import { RoomInventoryUpdateDialog } from "./RoomInventoryUpdateDialog";

const HOTELS_PATH = "/partner/hotels";

const roomsPath = (hotelId: string) => `${HOTELS_PATH}/${hotelId}/rooms`;

const roomPath = (hotelId: string, roomId: string) =>
  `${roomsPath(hotelId)}/${roomId}`;

export default function RoomInventoryPage() {
  const t = useTranslations("room_inventory_list");
  const tc = useTranslations("common");

  const router = useRouter();
  const params = useParams<{ id: string; roomId: string }>();
  const hotelId = params.id;
  const roomId = params.roomId;

  const { useRoomDetail } = useRoom();
  const { data: roomResponse } = useRoomDetail(hotelId, roomId);
  const room = roomResponse?.data;

  const {
    useRoomInventoryList,
    useRoomInventoryUpdate,
    useRoomInventoryDelete,
  } = useRoomInventory();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingInventory, setEditingInventory] =
    useState<RoomInventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<RoomInventoryItem | null>(null);

  const query = useMemo<RoomInventoryQuery | undefined>(() => {
    if (!appliedStartDate && !appliedEndDate) return undefined;

    return {
      ...(appliedStartDate ? { start_date: appliedStartDate } : {}),
      ...(appliedEndDate ? { end_date: appliedEndDate } : {}),
    };
  }, [appliedStartDate, appliedEndDate]);

  const { data, isLoading, isFetching, isError, refetch } =
    useRoomInventoryList(hotelId, roomId, query);

  const rows = useMemo(() => data?.data ?? [], [data]);
  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, pageCount);

  const pagedRows = useMemo(() => {
    const start = (currentPage - 1) * limit;
    return rows.slice(start, start + limit);
  }, [rows, currentPage, limit]);

  const updateMutation = useRoomInventoryUpdate();
  const deleteMutation = useRoomInventoryDelete();

  const isBusy = updateMutation.isPending || deleteMutation.isPending;

  const isRangeInvalid = Boolean(
    startDate && endDate && startDate > endDate
  );

  const hasFilterInput = Boolean(
    startDate || endDate || appliedStartDate || appliedEndDate
  );
  const hasAppliedFilter = Boolean(appliedStartDate || appliedEndDate);

  const handleApplyFilters = () => {
    if (isRangeInvalid) return;

    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
    setPage(1);
  };

  const handleClearFilters = () => {
    setStartDate("");
    setEndDate("");
    setAppliedStartDate("");
    setAppliedEndDate("");
    setPage(1);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync({
        hotelId,
        roomId,
        inventoryId: deleteTarget.id,
      });

      toast.add({
        type: "success",
        description: t("delete_success"),
        priority: "high",
      });

      setDeleteTarget(null);
      void refetch();
    } catch {
      // Errors are surfaced by showErrorToast in the mutation hook.
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap gap-1 text-sm text-[#595959] dark:text-gray-400">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                onClick={() => router.push(HOTELS_PATH)}
                className="hover:text-[#0071c2]"
              >
                {t("breadcrumb_hotels")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbSeparator />
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbLink
                onClick={() => router.push(roomsPath(hotelId))}
                className="hover:text-[#0071c2]"
              >
                {t("breadcrumb_rooms")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbSeparator />
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage>{t("breadcrumb_inventories")}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </nav>

      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(roomPath(hotelId, roomId))}
            className="shrink-0"
            aria-label={t("back_to_room")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
                {t("title")}
              </h1>

              {room && (
                <Badge className="rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                  {room.name}
                </Badge>
              )}
            </div>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {room ? t("room_context", { name: room.name }) : t("description")}
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          <Plus className="mr-2 h-4 w-4" />
          {t("create_inventory")}
        </Button>
      </div>

      {/* Date filters */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="inventory-filter-start">
              {t("filter_start_date")}
            </Label>
            <Input
              id="inventory-filter-start"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inventory-filter-end">
              {t("filter_end_date")}
            </Label>
            <Input
              id="inventory-filter-end"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>

          <div className="flex items-end gap-2 sm:col-span-2">
            <Button
              type="button"
              onClick={handleApplyFilters}
              disabled={isRangeInvalid}
              className="h-11 rounded-[3px] bg-[#0071c2] px-5 text-white hover:bg-[#005999]"
            >
              <Filter className="mr-2 h-4 w-4" />
              {t("filter_apply")}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleClearFilters}
              disabled={!hasFilterInput}
              className="h-11 rounded-[3px] border-[#0071c2] px-4 text-[#0071c2] hover:bg-[#ebf3ff] disabled:opacity-40"
            >
              <X className="mr-2 h-4 w-4" />
              {tc("filters.clear")}
            </Button>
          </div>
        </div>

        {isRangeInvalid && (
          <p className="mt-2 text-xs font-medium text-destructive">
            {t("invalid_range")}
          </p>
        )}
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      )}

      {/* Inventory table / empty state */}
      {!isError &&
        (rows.length === 0 && !isLoading && !isFetching ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
              <CalendarDays className="h-8 w-8" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
                {hasAppliedFilter
                  ? t("empty_filtered_title")
                  : t("empty_title")}
              </h2>
              <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
                {hasAppliedFilter
                  ? t("empty_filtered_description")
                  : t("empty_description")}
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              {hasAppliedFilter && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearFilters}
                  className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
                >
                  <X className="mr-2 h-4 w-4" />
                  {tc("filters.clear")}
                </Button>
              )}

              <Button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="bg-[#0071c2] text-white hover:bg-[#005999]"
              >
                <Plus className="mr-2 h-4 w-4" />
                {t("create_inventory")}
              </Button>
            </div>
          </div>
        ) : (
          <RoomInventoryTable
            data={pagedRows}
            page={currentPage}
            limit={limit}
            total={total}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
            loading={isLoading || isFetching}
            isBusy={isBusy}
            onEdit={setEditingInventory}
            onDelete={setDeleteTarget}
          />
        ))}

      {/* Create dialog */}
      <RoomInventoryCreateDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        hotelId={hotelId}
        roomId={roomId}
        onSuccess={() => void refetch()}
      />

      {/* Update dialog */}
      <RoomInventoryUpdateDialog
        open={!!editingInventory}
        onOpenChange={(open) => {
          if (!open) setEditingInventory(null);
        }}
        hotelId={hotelId}
        roomId={roomId}
        inventory={editingInventory}
        onSuccess={() => void refetch()}
      />

      {/* Delete confirmation */}
      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        title={t("delete_title")}
        description={
          deleteTarget
            ? t("delete_description", {
                date: formatInventoryDate(deleteTarget.date),
              })
            : ""
        }
      />
    </div>
  );
}
