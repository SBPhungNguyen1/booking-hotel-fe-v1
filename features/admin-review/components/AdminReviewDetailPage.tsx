"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarClock,
  MessageSquare,
  RefreshCw,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ReviewAvatar from "@/components/reviews/ReviewAvatar";
import ReviewStars from "@/components/reviews/ReviewStars";

import { ApiError } from "@/lib/errors";
import { formatBookingDateTime } from "@/features/bookings/utils/booking-format";
import type { ReviewData } from "@/features/reviews/types/review.type";
import { useAdminReview } from "../hooks/use-admin-review";
import AdminReviewDeleteDialog from "./AdminReviewDeleteDialog";

const ADMIN_REVIEWS_URI = "/admin/reviews";
const ADMIN_HOTELS_URI = "/admin/hotels";
const ADMIN_BOOKINGS_URI = "/admin/bookings";

function DetailSection({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        {icon}
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5 text-sm">
      <dt className="text-[#595959] dark:text-gray-400">{label}</dt>
      <dd className="text-right font-medium text-[#1a1a1a] dark:text-gray-50">
        {children}
      </dd>
    </div>
  );
}

const EMPTY_VALUE = "—";

export default function AdminReviewDetailPage() {
  const t = useTranslations("admin_reviews");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();

  const params = useParams<{ id: string }>();
  const reviewId = params.id ?? "";

  const [deleteOpen, setDeleteOpen] = useState(false);

  const { useAdminReviewDetail } = useAdminReview();
  const { data, isLoading, isFetching, isError, error, refetch } =
    useAdminReviewDetail(reviewId);

  const review: ReviewData | undefined = data?.data;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (isError || !review) {
    const notFound = error instanceof ApiError && error.statusCode === 404;

    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-[#a80d18] dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {notFound ? t("detail.not_found") : t("detail.load_error")}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {!notFound && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void refetch()}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            )}

            <Button
              nativeButton={false}
              render={<Link href={ADMIN_REVIEWS_URI} />}
              variant="outline"
              className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("detail.back_to_reviews")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={ADMIN_REVIEWS_URI}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("detail.back_to_reviews")}
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="break-all font-mono text-2xl font-bold text-[#003580] dark:text-white">
              {review.id}
            </h1>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <ReviewStars rating={review.rating} showValue />
            <span className="text-sm text-[#595959] dark:text-gray-400">
              {review.hotel?.name ?? review.hotel_id}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-busy={isFetching}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            {t("refresh")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteOpen(true)}
            className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#a80d18]"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {t("detail.delete")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <DetailSection
            icon={<Star className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.overview")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.review_id")}>
                <span className="break-all font-mono text-xs">{review.id}</span>
              </InfoRow>
              <InfoRow label={t("detail.fields.rating")}>
                <ReviewStars rating={review.rating} showValue />
              </InfoRow>
              <InfoRow label={t("detail.fields.comment")}>
                <span className="whitespace-pre-line text-left">
                  {review.comment?.trim()
                    ? review.comment
                    : t("detail.no_comment")}
                </span>
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<MessageSquare className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.partner_reply")}
          >
            {review.partner_reply ? (
              <div className="rounded-[3px] border-l-4 border-[#0071c2] bg-[#f2f8fd] p-3 dark:bg-[#0071c2]/10">
                <p className="whitespace-pre-line text-sm text-[#262626] dark:text-gray-200">
                  {review.partner_reply}
                </p>
                {review.replied_at && (
                  <p className="mt-2 text-xs text-[#595959] dark:text-gray-400">
                    {formatBookingDateTime(review.replied_at, locale)}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#595959] dark:text-gray-400">
                {t("detail.no_reply")}
              </p>
            )}
          </DetailSection>
        </div>

        <div className="min-w-0 space-y-5">
          <DetailSection
            icon={<UserRound className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.customer")}
          >
            <div className="flex items-center gap-3">
              <ReviewAvatar
                displayName={review.customer.display_name}
                avatarUrl={review.customer.avatar_url}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
                  {review.customer.display_name}
                </p>
                <p className="break-all font-mono text-xs text-[#595959] dark:text-gray-400">
                  {review.customer.id}
                </p>
              </div>
            </div>
          </DetailSection>

          <DetailSection
            icon={<Building2 className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.hotel")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.hotel_id")}>
                <Link
                  href={`${ADMIN_HOTELS_URI}/${review.hotel_id}`}
                  className="break-all font-mono text-xs font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {review.hotel_id}
                </Link>
              </InfoRow>
              <InfoRow label={t("hotel")}>
                {review.hotel?.name ?? EMPTY_VALUE}
              </InfoRow>
              <InfoRow label={t("detail.fields.booking_id")}>
                <Link
                  href={`${ADMIN_BOOKINGS_URI}/${review.booking_id}`}
                  className="break-all font-mono text-xs font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {review.booking_id}
                </Link>
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<CalendarClock className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.timeline")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.created_at")}>
                {formatBookingDateTime(review.created_at, locale)}
              </InfoRow>
              <InfoRow label={t("detail.fields.updated_at")}>
                {formatBookingDateTime(review.updated_at, locale)}
              </InfoRow>
              <InfoRow label={t("detail.fields.replied_at")}>
                {review.replied_at
                  ? formatBookingDateTime(review.replied_at, locale)
                  : EMPTY_VALUE}
              </InfoRow>
            </dl>
          </DetailSection>
        </div>
      </div>

      <AdminReviewDeleteDialog
        review={review}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => router.push(ADMIN_REVIEWS_URI)}
      />
    </div>
  );
}
