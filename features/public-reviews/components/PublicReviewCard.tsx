"use client";

import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, MessageSquareReply } from "lucide-react";

import ReviewAvatar from "@/components/reviews/ReviewAvatar";
import ReviewStars from "@/components/reviews/ReviewStars";
import { formatBookingDateTime } from "@/features/bookings/utils/booking-format";

import type { PublicReviewData } from "../types/public-review.type";

interface PublicReviewCardProps {
  review: PublicReviewData;
}

export default function PublicReviewCard({ review }: PublicReviewCardProps) {
  const t = useTranslations("public_reviews");
  const locale = useLocale();

  return (
    <article className="rounded-md border border-[#e7e7e7] bg-white p-4 dark:border-white/10 dark:bg-[#1c1f26]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ReviewAvatar
            displayName={review.customer.display_name}
            avatarUrl={review.customer.avatar_url}
          />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
              {review.customer.display_name || t("anonymous")}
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

      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#262626] dark:text-gray-200">
        {review.comment?.trim() ? review.comment : t("no_comment")}
      </p>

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
    </article>
  );
}
