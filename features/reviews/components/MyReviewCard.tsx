"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, MessageSquareReply, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import ReviewAvatar from "@/components/reviews/ReviewAvatar";
import ReviewStars from "@/components/reviews/ReviewStars";
import { formatBookingDateTime } from "@/features/bookings/utils/booking-format";

import type { ReviewData } from "../types/review.type";

interface MyReviewCardProps {
  review: ReviewData;
  onEdit: (review: ReviewData) => void;
  onDelete: (review: ReviewData) => void;
}

export default function MyReviewCard({
  review,
  onEdit,
  onDelete,
}: MyReviewCardProps) {
  const t = useTranslations("customer_reviews");
  const locale = useLocale();

  const hotelHref = `/hotels?keyword=${encodeURIComponent(review.hotel.name)}`;

  return (
    <article className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ReviewAvatar
            displayName={review.customer.display_name}
            avatarUrl={review.customer.avatar_url}
          />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
              {review.customer.display_name}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#595959] dark:text-gray-400">
              <CalendarDays className="h-3.5 w-3.5" />
              {t("reviewed_on", {
                date: formatBookingDateTime(review.created_at, locale),
              })}
            </p>
          </div>
        </div>

        <ReviewStars rating={review.rating} showValue />
      </div>

      <div className="mt-4">
        <Link
          href={hotelHref}
          className="text-base font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
        >
          {review.hotel.name}
        </Link>

        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#262626] dark:text-gray-200">
          {review.comment}
        </p>
      </div>

      {review.partner_reply && (
        <div className="mt-4 rounded-[3px] border-l-4 border-[#0071c2] bg-[#f2f8fd] p-3 dark:bg-[#0071c2]/10">
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#003580] dark:text-[#6bb9f0]">
            <MessageSquareReply className="h-4 w-4" />
            {t("partner_reply")}
          </p>
          <p className="mt-1.5 whitespace-pre-line text-sm text-[#262626] dark:text-gray-200">
            {review.partner_reply}
          </p>
          {review.replied_at && (
            <p className="mt-1 text-xs text-[#595959] dark:text-gray-400">
              {formatBookingDateTime(review.replied_at, locale)}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e7e7e7] pt-3 dark:border-white/10">
        <Button
          nativeButton={false}
          render={<Link href={`/customer/bookings/${review.booking_id}`} />}
          variant="link"
          size="sm"
          className="h-auto p-0 text-xs"
        >
          {t("view_booking")}
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit(review)}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <Pencil className="mr-1.5 h-4 w-4" />
            {t("edit_review")}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onDelete(review)}
            className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea]"
          >
            <Trash2 className="mr-1.5 h-4 w-4" />
            {t("delete_review")}
          </Button>
        </div>
      </div>
    </article>
  );
}
