"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, RefreshCw } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";
import { showErrorToast } from "@/utils/show-error-toast";

import useRoom from "@/features/rooms/hooks/use-room";
import {
  RoomPartnerQuery,
  type RoomPartnerItem,
} from "@/features/rooms/types/room.type";
import { RoomCard } from "@/features/rooms/components/RoomCard";
import { RoomFormDialog } from "@/features/rooms/components/RoomFormDialog";

const HOTELS_URI = "/partner/hotels";

export default function PartnerRoomsPage() {
  const t = useTranslations("room_list");
  const tc = useTranslations("common");
  const trd = useTranslations("room_detail");
  const params = useParams<{ id: string }>();
  const hotelId = params.id;
  const router = useRouter();

  const {
    useRoomList,
    useRoomCreate,
    useRoomUpdate,
    useRoomDelete,
    useRoomActivate,
    useRoomDeactivate,
  } = useRoom();

  const roomQuery: RoomPartnerQuery = {
    page: 1,
    limit: 10,
    sort_by: "created_at",
    sort_order: "DESC",
  };

  const { data, isLoading, isError, refetch } = useRoomList(hotelId, roomQuery);
  const rooms = data?.data?.items ?? [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<RoomPartnerItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoomPartnerItem | null>(
    null
  );

  const createMutation = useRoomCreate();
  const updateMutation = useRoomUpdate();
  const deleteMutation = useRoomDelete();
  const activateMutation = useRoomActivate();
  const deactivateMutation = useRoomDeactivate();

  const isCreatingOrUpdating =
    createMutation.isPending || updateMutation.isPending;
  const isDeleting = deleteMutation.isPending;
  const isActivating = activateMutation.isPending;
  const isDeactivating = deactivateMutation.isPending;

  const togglingId =
    isActivating || isDeactivating
      ? isActivating
        ? activateMutation.variables?.roomId ?? null
        : deactivateMutation.variables?.roomId ?? null
      : null;

  const deletingId = deleteMutation.variables?.roomId ?? null;

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (r: RoomPartnerItem) => {
    setEditing(r);
    setDialogOpen(true);
  };

  const handleManage = (room: RoomPartnerItem) => {
    router.push(`/partner/hotels/${hotelId}/rooms/${room.id}`);
  };

  const handleActivate = async (roomId: string) => {
    try {
      await activateMutation.mutateAsync({ hotelId, roomId });
      toast.add({
        type: "success",
        description: t("activate_success"),
        priority: "high",
      });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleDeactivate = async (roomId: string) => {
    try {
      await deactivateMutation.mutateAsync({ hotelId, roomId });
      toast.add({
        type: "success",
        description: t("deactivate_success"),
        priority: "high",
      });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleDelete = (room: RoomPartnerItem) => {
    setDeleteTarget(room);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ hotelId, roomId: deleteTarget.id });
      toast.add({
        type: "success",
        description: t("delete_success"),
        priority: "high",
      });
      setDeleteTarget(null);
    } catch (error) {
      showErrorToast(error);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="min-w-0">
              <Skeleton className="h-10 w-64" />
              <p className="mt-1 h-4 w-1/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
            </div>
          </div>
          <div className="shrink-0">
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <RoomCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4 p-5">
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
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
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap gap-1 text-sm text-[#595959] dark:text-gray-400">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                onClick={() => router.push(HOTELS_URI)}
                className="hover:text-[#0071c2]"
              >
                {t("breadcrumb_hotels")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbSeparator />
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage>{t("breadcrumb_rooms")}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </nav>

      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <Plus className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
              {t("title")}
            </h1>
            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("description")}
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={openCreate}
          className="bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          <Plus className="mr-2 h-4 w-4" />
          {t("create_room")}
        </Button>
      </div>

      {rooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
            <Plus className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#1a1a1a] dark:text-gray-100">
              {t("no_rooms")}
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#595959] dark:text-gray-400">
              {t("no_rooms_description")}
            </p>
          </div>
          <Button
            type="button"
            onClick={openCreate}
            className="mt-4 bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t("create_room")}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {rooms.map((r) => (
            <RoomCard
              key={r.id}
              room={r}
              listT={t}
              tc={tc}
              onEdit={openEdit}
              onManage={handleManage}
              onActivate={handleActivate}
              onDeactivate={handleDeactivate}
              onDelete={handleDelete}
              isPending={isCreatingOrUpdating}
              deletingId={deletingId}
              togglingId={togglingId}
            />
          ))}
        </div>
      )}

      <RoomFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        hotelId={hotelId}
        onSuccess={() => {
          refetch();
          setEditing(null);
        }}
      />

      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(o) => {
          if (!o && !isDeleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("delete_title")}
        description={
          deleteTarget
            ? t("delete_description", { name: deleteTarget.name })
            : ""
        }
      />
    </div>
  );
}

function RoomCardSkeleton() {
  return (
    <article className="overflow-hidden rounded-xl border border-[#e7e7e7] bg-white dark:border-white/10 dark:bg-[#1c1f26]">
      <div className="aspect-[16/9] w-full bg-[#e7e7e7] dark:bg-white/5" />
      <div className="p-4 space-y-4">
        <div className="h-4 w-3/4 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
        <div className="h-4 w-1/2 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
          <div className="sm:col-span-2 h-8 w-2/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-1/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
          <div className="h-8 w-1/3 animate-pulse rounded-full bg-[#e7e7e7] dark:bg-white/10" />
        </div>
      </div>
    </article>
  );
}
