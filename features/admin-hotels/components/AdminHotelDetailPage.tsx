"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  Ban,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ImageOff,
  Images,
  MapPin,
  RotateCcw,
  Sparkles,
  Star,
  Store,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import CategoryIcon from "@/features/categories/components/CategoryIcon";
import { formatDateTime } from "@/features/categories/utils/category-format";
import HotelStatusBadge from "@/features/hotels/components/HotelStatusBadge";

import { useAdminHotelDetail } from "../hooks/use-admin-hotel";
import type { HotelAdminDetailItem } from "../types/admin-hotel.type";
import {
  asHotelStatus,
  canApproveHotel,
  canRejectHotel,
  canRestoreHotel,
  canSuspendHotel,
  sortHotelImages,
} from "../utils/admin-hotel-options";
import AdminHotelActionDialogs, {
  type AdminHotelActionTarget,
} from "./AdminHotelActionDialogs";

const ADMIN_HOTELS_URI = "/admin/hotels";

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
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
  icon: ReactNode;
  children: ReactNode;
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

function HotelImagePreview({ src, alt }: { src: string; alt: string }) {
  const t = useTranslations("admin_hotel_detail");
  const [failed, setFailed] = useState(false);

  const isValidUrl = useMemo(() => {
    try {
      new URL(src);
      return true;
    } catch {
      return false;
    }
  }, [src]);

  if (!isValidUrl || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#8a8a8a] dark:text-gray-400">
        <ImageOff className="h-7 w-7" />
        <span className="text-xs">{t("invalid_image")}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function AdminHotelDetailPage() {
  const t = useTranslations("admin_hotel_detail");
  const tType = useTranslations("hotel_type");
  const tActions = useTranslations("admin_hotel_actions");
  const tc = useTranslations("common");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const hotelId = params.id;

  const { data: hotelResponse, isLoading, isError } =
    useAdminHotelDetail(hotelId);

  const [actionTarget, setActionTarget] =
    useState<AdminHotelActionTarget | null>(null);

  const hotel: HotelAdminDetailItem | undefined = hotelResponse?.data;

  const images = useMemo(
    () => (hotel ? sortHotelImages(hotel.images ?? []) : []),
    [hotel]
  );

  const amenityGroups = useMemo(() => {
    const groups = new Map<
      string,
      {
        id: string;
        name: string;
        items: HotelAdminDetailItem["amenities"];
      }
    >();

    for (const amenity of hotel?.amenities ?? []) {
      const categoryId = amenity.category?.id ?? "uncategorized";

      const group = groups.get(categoryId) ?? {
        id: categoryId,
        name: amenity.category?.name_en ?? t("uncategorized"),
        items: [],
      };

      group.items.push(amenity);
      groups.set(categoryId, group);
    }

    return [...groups.values()];
  }, [hotel, t]);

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
          onClick={() => router.push(ADMIN_HOTELS_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back_to_hotels")}
        </Button>
      </div>
    );
  }

  const openAction = (action: AdminHotelActionTarget["action"]) =>
    setActionTarget({ id: hotel.id, name: hotel.name, action });

  const showRejection =
    hotel.status === "REJECTED" || Boolean(hotel.rejection_reason);

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(ADMIN_HOTELS_URI)}
            className="shrink-0"
            aria-label={t("back_to_hotels")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
                {hotel.name}
              </h1>

              <HotelStatusBadge status={asHotelStatus(hotel.status)} />
            </div>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("subtitle")}
            </p>
          </div>
        </div>

        {/* Status-aware moderation actions */}
        <div className="flex flex-wrap gap-2">
          {canApproveHotel(hotel.status) && (
            <Button
              type="button"
              onClick={() => openAction("approve")}
              className="bg-[#008009] text-white hover:bg-[#006b07]"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {tActions("approve_confirm")}
            </Button>
          )}

          {canRejectHotel(hotel.status) && (
            <Button
              type="button"
              variant="outline"
              onClick={() => openAction("reject")}
              className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
            >
              <XCircle className="mr-2 h-4 w-4" />
              {tActions("reject_confirm")}
            </Button>
          )}

          {canSuspendHotel(hotel.status) && (
            <Button
              type="button"
              variant="outline"
              onClick={() => openAction("suspend")}
              className="border-[#b25e00] text-[#b25e00] hover:bg-[#fff4e5] hover:text-[#b25e00]"
            >
              <Ban className="mr-2 h-4 w-4" />
              {tActions("suspend_confirm")}
            </Button>
          )}

          {canRestoreHotel(hotel.status) && (
            <Button
              type="button"
              onClick={() => openAction("restore")}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              {tActions("restore_confirm")}
            </Button>
          )}
        </div>
      </div>

      {/* General information */}
      <SectionCard
        title={t("general_information")}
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
            value={<HotelStatusBadge status={asHotelStatus(hotel.status)} />}
          />

          <InfoRow label={t("created_at")} value={formatDateTime(hotel.created_at)} />

          <InfoRow label={t("updated_at")} value={formatDateTime(hotel.updated_at)} />

          <InfoRow label={t("check_in_time")} value={hotel.check_in_time} />

          <InfoRow label={t("check_out_time")} value={hotel.check_out_time} />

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

      {/* Partner information */}
      <SectionCard
        title={t("partner_information")}
        icon={<Store className="h-5 w-5" />}
      >
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoRow
            label={t("business_name")}
            value={hotel.partner?.business_name ?? t("not_available")}
          />

          <InfoRow
            label={t("tax_code")}
            value={
              hotel.partner?.tax_code ? (
                <span className="font-mono text-xs">
                  {hotel.partner.tax_code}
                </span>
              ) : (
                t("not_available")
              )
            }
          />

          <InfoRow
            label={t("business_email")}
            value={
              hotel.partner?.business_email ? (
                <a
                  href={`mailto:${hotel.partner.business_email}`}
                  className="text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {hotel.partner.business_email}
                </a>
              ) : (
                t("not_available")
              )
            }
          />

          <InfoRow
            label={t("business_phone")}
            value={
              hotel.partner?.business_phone ? (
                <a
                  href={`tel:${hotel.partner.business_phone}`}
                  className="text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {hotel.partner.business_phone}
                </a>
              ) : (
                t("not_available")
              )
            }
          />
        </dl>
      </SectionCard>

      {/* Amenities */}
      <SectionCard
        title={t("amenities")}
        icon={<Sparkles className="h-5 w-5" />}
      >
        {amenityGroups.length === 0 ? (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("no_amenities")}
          </p>
        ) : (
          <div className="space-y-5">
            {amenityGroups.map((group) => (
              <div key={group.id}>
                <h3 className="mb-2 text-sm font-semibold text-[#003580] dark:text-gray-200">
                  {group.name}
                </h3>

                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((amenity) => (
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
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Images */}
      <SectionCard title={t("images")} icon={<Images className="h-5 w-5" />}>
        {images.length === 0 ? (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("no_images")}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <li
                key={image.id}
                className="overflow-hidden rounded-md border border-[#e7e7e7] bg-white shadow-sm dark:border-white/10 dark:bg-[#1c1f26]"
              >
                <div className="relative aspect-[4/3] w-full bg-[#f2f2f2] dark:bg-white/5">
                  <HotelImagePreview
                    src={image.image_url}
                    alt={t("image_alt")}
                  />

                  {image.is_thumbnail && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-[3px] bg-[#008009] px-2 py-1 text-xs font-semibold text-white shadow-sm">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t("thumbnail_badge")}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="text-xs text-[#595959] dark:text-gray-400">
                    {t("display_order", { order: image.display_order })}
                  </span>

                  {image.is_thumbnail && (
                    <Badge
                      variant="secondary"
                      className="rounded-[3px] bg-[#e6f4e7] px-2 py-0.5 text-xs font-semibold text-[#008009] hover:bg-[#e6f4e7]"
                    >
                      {t("cover")}
                    </Badge>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Rejection information */}
      {showRejection && (
        <SectionCard
          title={t("rejection_information")}
          icon={<CalendarCheck className="h-5 w-5" />}
        >
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-3">
              <InfoRow
                label={t("rejection_reason")}
                value={
                  hotel.rejection_reason ? (
                    <span className="text-[#d4111e]">
                      {hotel.rejection_reason}
                    </span>
                  ) : (
                    t("not_available")
                  )
                }
              />
            </div>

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

            <InfoRow
              label={t("status")}
              value={<HotelStatusBadge status={asHotelStatus(hotel.status)} />}
            />
          </dl>
        </SectionCard>
      )}

      <p className="text-xs text-[#595959] dark:text-gray-400">
        {tc("fields.updated_at")}: {formatDateTime(hotel.updated_at)}
      </p>

      {/* Moderation dialogs */}
      <AdminHotelActionDialogs
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </div>
  );
}
