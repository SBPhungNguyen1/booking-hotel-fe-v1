"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarCheck,
  CalendarX,
  Clock,
  Images,
  MapPin,
  Pencil,
  Send,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import CategoryIcon from "@/features/categories/components/CategoryIcon";
import {
  formatDate,
  formatDateTime,
} from "@/features/categories/utils/category-format";

import useHotel from "../hooks/use-hotel";
import type { HotelPartnerItem } from "../types/hotel.type";
import {
  canCancelHotelSubmission,
  canEditHotel,
  canSubmitHotel,
} from "../utils/hotel-options";
import HotelConfirmDialog from "./HotelConfirmDialog";
import HotelStatusBadge from "./HotelStatusBadge";

const MY_HOTELS_URI = "/partner/hotels";

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
        {label}
      </dt>

      <dd className="break-words text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
        {value}
      </dd>
    </div>
  );
}

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
        {icon}
        {title}
      </h2>

      {children}
    </section>
  );
}

export default function HotelPartnerDetailPage() {
  const t = useTranslations("hotel_detail");
  const tType = useTranslations("hotel_type");
  const tWorkflow = useTranslations("hotel_workflow");
  const tc = useTranslations("common");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const hotelId = params.id;

  const {
    useHotelPartnerDetail,
    useHotelPartnerDelete,
    useHotelPartnerSubmit,
    useHotelPartnerCancelSubmission,
  } = useHotel();

  const {
    data: hotelResponse,
    isLoading,
    isError,
  } = useHotelPartnerDetail(hotelId);

  const { mutateAsync: deleteHotel, isPending: isDeleting } =
    useHotelPartnerDelete();
  const { mutateAsync: submitHotel, isPending: isSubmitting } =
    useHotelPartnerSubmit();
  const { mutateAsync: cancelSubmission, isPending: isCancelling } =
    useHotelPartnerCancelSubmission();

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const hotel: HotelPartnerItem | undefined = hotelResponse?.data;

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-52 w-full" />
      </div>
    );
  }

  if (isError || !hotel) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-destructive">
          {isError ? t("load_error") : t("not_found")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(MY_HOTELS_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back_to_hotels")}
        </Button>
      </div>
    );
  }

  const confirmDelete = async () => {
    await deleteHotel(hotel.id);

    toast.add({
      type: "success",
      description: t("delete_success"),
      priority: "high",
    });

    setIsDeleteOpen(false);
    router.push(MY_HOTELS_URI);
  };

  const confirmSubmit = async () => {
    await submitHotel(hotel.id);

    toast.add({
      type: "success",
      description: tWorkflow("submit_success"),
      priority: "high",
    });

    setIsSubmitOpen(false);
  };

  const confirmCancelSubmission = async () => {
    await cancelSubmission(hotel.id);

    toast.add({
      type: "success",
      description: tWorkflow("cancel_success"),
      priority: "high",
    });

    setIsCancelOpen(false);
  };

  const amenities = hotel.amenities ?? [];

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(MY_HOTELS_URI)}
            className="shrink-0"
            aria-label={t("back_to_hotels")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
                {hotel.name}
              </h1>

              <HotelStatusBadge status={hotel.status} />
            </div>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("subtitle")}
            </p>
          </div>
        </div>

        {/* Status-aware actions */}
        <div className="flex flex-wrap gap-2">
          {canEditHotel(hotel.status) && (
            <Button
              type="button"
              onClick={() => router.push(`${MY_HOTELS_URI}/${hotel.id}/edit`)}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              <Pencil className="mr-2 h-4 w-4" />
              {t("edit")}
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              router.push(`${MY_HOTELS_URI}/${hotel.id}/amenities`)
            }
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {t("manage_amenities")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`${MY_HOTELS_URI}/${hotel.id}/images`)}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <Images className="mr-2 h-4 w-4" />
            {t("manage_images")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`${MY_HOTELS_URI}/${hotel.id}/rooms`)}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <BedDouble className="mr-2 h-4 w-4" />
            {t("manage_rooms")}
          </Button>

          {canSubmitHotel(hotel.status) && (
            <Button
              type="button"
              onClick={() => setIsSubmitOpen(true)}
              className="bg-[#008009] text-white hover:bg-[#006b07]"
            >
              <Send className="mr-2 h-4 w-4" />
              {t("submit")}
            </Button>
          )}

          {canCancelHotelSubmission(hotel.status) && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCancelOpen(true)}
              className="border-[#b25e00] text-[#b25e00] hover:bg-[#fff4e5]"
            >
              <CalendarX className="mr-2 h-4 w-4" />
              {t("cancel_submission")}
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() => setIsDeleteOpen(true)}
            className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {t("delete")}
          </Button>
        </div>
      </div>

      {/* Overview */}
      <SectionCard
        title={t("basic_information")}
        icon={<Building2 className="h-5 w-5" />}
      >
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoRow label={t("name")} value={hotel.name} />
          <InfoRow
            label={t("slug")}
            value={<span className="font-mono text-xs">{hotel.slug}</span>}
          />
          <InfoRow label={t("hotel_type")} value={tType(hotel.hotel_type)} />
          <InfoRow
            label={t("star_rating")}
            value={
              hotel.star_rating ? (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-[#febb02] text-[#febb02]" />
                  {hotel.star_rating}
                </span>
              ) : (
                t("not_available")
              )
            }
          />
          <InfoRow
            label={t("status")}
            value={<HotelStatusBadge status={hotel.status} />}
          />
          <InfoRow
            label={t("created_at")}
            value={formatDate(hotel.created_at)}
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <InfoRow
              label={t("description")}
              value={hotel.description || t("not_available")}
            />
          </div>
        </dl>
      </SectionCard>

      {/* Location */}
      <SectionCard title={t("location")} icon={<MapPin className="h-5 w-5" />}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <InfoRow label={t("address")} value={hotel.address} />
          </div>
          <InfoRow label={t("ward")} value={hotel.ward || t("not_available")} />
          <InfoRow label={t("district")} value={hotel.district} />
          <InfoRow label={t("city")} value={hotel.city} />
          <InfoRow label={t("country")} value={hotel.country} />
          <InfoRow label={t("latitude")} value={hotel.latitude} />
          <InfoRow label={t("longitude")} value={hotel.longitude} />
        </dl>
      </SectionCard>

      {/* Stay times */}
      <SectionCard title={t("stay_times")} icon={<Clock className="h-5 w-5" />}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoRow label={t("check_in_time")} value={hotel.check_in_time} />
          <InfoRow label={t("check_out_time")} value={hotel.check_out_time} />
        </dl>
      </SectionCard>

      {/* Approval */}
      <SectionCard
        title={t("approval_information")}
        icon={<CalendarCheck className="h-5 w-5" />}
      >
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoRow
            label={t("status")}
            value={<HotelStatusBadge status={hotel.status} />}
          />
          <InfoRow
            label={t("approved_by")}
            value={
              hotel.approved_by_id ? (
                <span className="font-mono text-xs">
                  {hotel.approved_by_id}
                </span>
              ) : (
                t("not_available")
              )
            }
          />
          <InfoRow
            label={t("approved_at")}
            value={
              hotel.approved_at
                ? formatDateTime(hotel.approved_at)
                : t("not_available")
            }
          />
          {hotel.rejection_reason && (
            <div className="sm:col-span-2 lg:col-span-3">
              <InfoRow
                label={t("rejection_reason")}
                value={
                  <span className="text-[#d4111e]">
                    {hotel.rejection_reason}
                  </span>
                }
              />
            </div>
          )}
        </dl>
      </SectionCard>

      {/* Amenities */}
      <SectionCard
        title={t("amenities")}
        icon={<Sparkles className="h-5 w-5" />}
      >
        {amenities.length === 0 ? (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("no_amenities")}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {amenities.map((amenity) => (
              <li
                key={amenity.id}
                className="flex items-start gap-3 rounded-[3px] border border-[#dbe5f1] bg-[#f2f8fd] p-3 dark:border-white/10 dark:bg-white/5"
              >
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
                    {amenity.category?.name_en ?? t("not_available")}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Delete confirmation */}
      <DeleteConfirmAlert
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("delete_title")}
        description={t("delete_description", { name: hotel.name })}
      />

      {/* Submit for approval */}
      <HotelConfirmDialog
        open={isSubmitOpen}
        onOpenChange={setIsSubmitOpen}
        onConfirm={confirmSubmit}
        isLoading={isSubmitting}
        title={tWorkflow("submit_title")}
        description={tWorkflow("submit_description", { name: hotel.name })}
        confirmLabel={tWorkflow("submit_confirm")}
      />

      {/* Cancel submission */}
      <HotelConfirmDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        onConfirm={confirmCancelSubmission}
        isLoading={isCancelling}
        title={tWorkflow("cancel_title")}
        description={tWorkflow("cancel_description", { name: hotel.name })}
        confirmLabel={tWorkflow("cancel_confirm")}
      />

      <p className="text-xs text-[#595959] dark:text-gray-400">
        {tc("fields.updated_at")}: {formatDateTime(hotel.updated_at)}
      </p>
    </div>
  );
}
