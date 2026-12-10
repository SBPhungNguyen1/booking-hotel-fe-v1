"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Plus, RefreshCw, Sparkles, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";

import CategoryIcon from "@/features/categories/components/CategoryIcon";
import useAmenity from "@/features/amenities/hooks/use-amenity";
import { AmenityQuery } from "@/features/amenities/types/amenity.type";
import type { AmenityItem } from "@/features/amenities/types/amenity.type";

import useHotel from "../hooks/use-hotel";
import HotelConfirmDialog from "./HotelConfirmDialog";

const MY_HOTELS_URI = "/partner/hotels";

const AMENITY_OPTIONS_QUERY: AmenityQuery = (() => {
  const query = new AmenityQuery();
  query.page = 1;
  query.limit = 100;
  query.sort_by = "name_en";
  query.sort_order = "ASC";

  return query;
})();

interface AmenityGroup {
  categoryId: string;
  categoryName: string;
  amenities: AmenityItem[];
}

const groupByCategory = (amenities: AmenityItem[]): AmenityGroup[] => {
  const groups = new Map<string, AmenityGroup>();

  for (const amenity of amenities) {
    const categoryId = amenity.category?.id ?? "uncategorized";
    const categoryName = amenity.category?.name_en ?? "";

    const group = groups.get(categoryId) ?? {
      categoryId,
      categoryName,
      amenities: [],
    };

    group.amenities.push(amenity);
    groups.set(categoryId, group);
  }

  return [...groups.values()];
};

export default function HotelAmenityPage() {
  const t = useTranslations("hotel_amenity");
  const tDetail = useTranslations("hotel_detail");
  const tc = useTranslations("common");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const hotelId = params.id;

  const {
    useHotelPartnerDetail,
    useHotelPartnerAddAmenities,
    useHotelPartnerUpdateAmenities,
    useHotelPartnerDeleteAmenity,
  } = useHotel();

  const { useAmenityList } = useAmenity();

  const {
    data: hotelResponse,
    isLoading: isLoadingHotel,
    isError: isHotelError,
    refetch: refetchHotel,
  } = useHotelPartnerDetail(hotelId);

  const {
    data: amenityResponse,
    isLoading: isLoadingAmenities,
    isError: isAmenityError,
    refetch: refetchAmenities,
  } = useAmenityList(AMENITY_OPTIONS_QUERY);

  const { mutateAsync: addAmenities, isPending: isAdding } =
    useHotelPartnerAddAmenities();
  const { mutateAsync: replaceAmenities, isPending: isReplacing } =
    useHotelPartnerUpdateAmenities();
  const { mutateAsync: removeAmenity, isPending: isRemoving } =
    useHotelPartnerDeleteAmenity();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isReplaceOpen, setIsReplaceOpen] = useState(false);
  const [isReplaceConfirmOpen, setIsReplaceConfirmOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<AmenityItem | null>(null);

  const [addSelection, setAddSelection] = useState<string[]>([]);
  const [replaceSelection, setReplaceSelection] = useState<string[]>([]);

  const hotel = hotelResponse?.data;

  const currentAmenities = useMemo(
    () => hotel?.amenities ?? [],
    [hotel]
  );

  const currentIds = useMemo(
    () => new Set(currentAmenities.map((amenity) => amenity.id)),
    [currentAmenities]
  );

  const allAmenities = useMemo(
    () => amenityResponse?.data?.items ?? [],
    [amenityResponse]
  );

  const addableAmenities = useMemo(
    () => allAmenities.filter((amenity) => !currentIds.has(amenity.id)),
    [allAmenities, currentIds]
  );

  const addGroups = useMemo(
    () => groupByCategory(addableAmenities),
    [addableAmenities]
  );

  const replaceGroups = useMemo(
    () => groupByCategory(allAmenities),
    [allAmenities]
  );

  const toggleSelection = (
    selection: string[],
    id: string,
    checked: boolean
  ) =>
    checked
      ? [...new Set([...selection, id])]
      : selection.filter((value) => value !== id);

  const openAddDialog = () => {
    setAddSelection([]);
    setIsAddOpen(true);
  };

  const openReplaceDialog = () => {
    setReplaceSelection(currentAmenities.map((amenity) => amenity.id));
    setIsReplaceOpen(true);
  };

  const submitAdd = async () => {
    if (addSelection.length === 0) return;

    await addAmenities({
      id: hotelId,
      data: { amenity_ids: addSelection },
    });

    toast.add({
      type: "success",
      description: t("add_success"),
      priority: "high",
    });

    setIsAddOpen(false);
    setAddSelection([]);
  };

  const submitReplace = async () => {
    if (replaceSelection.length === 0) return;

    await replaceAmenities({
      id: hotelId,
      data: { amenity_ids: replaceSelection },
    });

    toast.add({
      type: "success",
      description: t("replace_success"),
      priority: "high",
    });

    setIsReplaceConfirmOpen(false);
    setIsReplaceOpen(false);
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;

    await removeAmenity({ id: hotelId, amenityId: removeTarget.id });

    toast.add({
      type: "success",
      description: t("remove_success"),
      priority: "high",
    });

    setRemoveTarget(null);
  };

  if (isLoadingHotel) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (isHotelError || !hotel) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-destructive">{t("load_error")}</p>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => void refetchHotel()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(MY_HOTELS_URI)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back_to_hotel")}
          </Button>
        </div>
      </div>
    );
  }

  const renderAmenityOption = (
    amenity: AmenityItem,
    selection: string[],
    onChange: (next: string[]) => void,
    idPrefix: string
  ) => (
    <label
      key={amenity.id}
      htmlFor={`${idPrefix}-${amenity.id}`}
      className="flex cursor-pointer items-start gap-3 rounded-[3px] border border-[#e7e7e7] p-3 transition-colors hover:bg-[#f2f8fd] dark:border-white/10 dark:hover:bg-white/5"
    >
      <Checkbox
        id={`${idPrefix}-${amenity.id}`}
        checked={selection.includes(amenity.id)}
        onCheckedChange={(checked) =>
          onChange(toggleSelection(selection, amenity.id, !!checked))
        }
      />

      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        <CategoryIcon name={amenity.icon} className="h-4 w-4" />
      </span>

      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#1a1a1a] dark:text-gray-50">
          {amenity.name_en}
        </span>

        <span className="block text-xs text-[#595959] dark:text-gray-400">
          {amenity.name_vi}
        </span>
      </span>
    </label>
  );

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(`${MY_HOTELS_URI}/${hotel.id}`)}
            className="shrink-0"
            aria-label={t("back_to_hotel")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
              {t("title")}
            </h1>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {hotel.name}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={openAddDialog}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t("add_action")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={openReplaceDialog}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("replace_action")}
          </Button>
        </div>
      </div>

      {/* Current amenities */}
      <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
        <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
          <Sparkles className="h-5 w-5" />
          {t("current_title")}
        </h2>

        <p className="mb-4 text-sm text-[#595959] dark:text-gray-400">
          {t("current_description", { count: currentAmenities.length })}
        </p>

        {currentAmenities.length === 0 ? (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("empty")}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {currentAmenities.map((amenity) => (
              <li
                key={amenity.id}
                className="flex items-start justify-between gap-3 rounded-[3px] border border-[#dbe5f1] bg-[#f2f8fd] p-3 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                    <CategoryIcon name={amenity.icon} className="h-4 w-4" />
                  </span>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1a1a1a] dark:text-gray-50">
                      {amenity.name_en}
                    </div>

                    <div className="text-xs text-[#595959] dark:text-gray-400">
                      {amenity.name_vi}
                    </div>

                    <div className="mt-1 inline-flex rounded-[3px] bg-[#ebf3ff] px-1.5 py-0.5 text-[11px] font-medium text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                      {amenity.category?.name_en ?? tDetail("not_available")}
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setRemoveTarget(amenity)}
                  aria-label={t("remove_action")}
                  className="h-8 w-8 shrink-0 text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Add amenities dialog */}
      <Dialog
        open={isAddOpen}
        onOpenChange={(open) => {
          if (!open && isAdding) return;
          setIsAddOpen(open);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle className="text-[#003580] dark:text-white">
              {t("add_title")}
            </DialogTitle>
            <DialogDescription>{t("add_description")}</DialogDescription>
          </DialogHeader>

          {isLoadingAmenities ? (
            <Skeleton className="h-40 w-full" />
          ) : isAmenityError ? (
            <div className="space-y-3">
              <p className="text-sm text-destructive">{t("amenities_load_error")}</p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refetchAmenities()}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            </div>
          ) : addableAmenities.length === 0 ? (
            <p className="text-sm text-[#595959] dark:text-gray-400">
              {t("add_empty")}
            </p>
          ) : (
            <div className="space-y-5">
              {addGroups.map((group) => (
                <div key={group.categoryId} className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-200">
                    {group.categoryName || t("uncategorized")}
                  </h3>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {group.amenities.map((amenity) =>
                      renderAmenityOption(
                        amenity,
                        addSelection,
                        setAddSelection,
                        "add-amenity"
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={isAdding}
              onClick={() => setIsAddOpen(false)}
            >
              {tc("actions.cancel")}
            </Button>

            <Button
              type="button"
              disabled={isAdding || addSelection.length === 0}
              onClick={() => void submitAdd()}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isAdding
                ? t("adding")
                : t("add_submit", { count: addSelection.length })}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Replace amenities dialog */}
      <Dialog
        open={isReplaceOpen}
        onOpenChange={(open) => {
          if (!open && isReplacing) return;
          setIsReplaceOpen(open);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle className="text-[#003580] dark:text-white">
              {t("replace_title")}
            </DialogTitle>
            <DialogDescription>{t("replace_description")}</DialogDescription>
          </DialogHeader>

          {isLoadingAmenities ? (
            <Skeleton className="h-40 w-full" />
          ) : isAmenityError ? (
            <div className="space-y-3">
              <p className="text-sm text-destructive">{t("amenities_load_error")}</p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refetchAmenities()}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {replaceGroups.map((group) => (
                <div key={group.categoryId} className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-200">
                    {group.categoryName || t("uncategorized")}
                  </h3>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {group.amenities.map((amenity) =>
                      renderAmenityOption(
                        amenity,
                        replaceSelection,
                        setReplaceSelection,
                        "replace-amenity"
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={isReplacing}
              onClick={() => setIsReplaceOpen(false)}
            >
              {tc("actions.cancel")}
            </Button>

            <Button
              type="button"
              disabled={isReplacing || replaceSelection.length === 0}
              onClick={() => setIsReplaceConfirmOpen(true)}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {t("replace_submit", { count: replaceSelection.length })}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Replace confirmation */}
      <HotelConfirmDialog
        open={isReplaceConfirmOpen}
        onOpenChange={setIsReplaceConfirmOpen}
        onConfirm={submitReplace}
        isLoading={isReplacing}
        title={t("replace_confirm_title")}
        description={t("replace_confirm_description", {
          count: replaceSelection.length,
        })}
        confirmLabel={t("replace_confirm")}
      />

      {/* Remove one amenity */}
      <HotelConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        onConfirm={confirmRemove}
        isLoading={isRemoving}
        title={t("remove_title")}
        description={t("remove_description", {
          name: removeTarget?.name_en ?? "",
        })}
        confirmLabel={t("remove_confirm")}
        destructive
      />
    </div>
  );
}
