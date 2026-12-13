"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, MessageSquare, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ReviewStars from "@/components/reviews/ReviewStars";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";

import { useMyReviews } from "../hooks/use-review";
import { MyReviewQuery } from "../types/review.type";
import CreateReviewDialog from "./CreateReviewDialog";

interface BookingReviewSectionProps {
  booking: BookingCreateData;
}

const MY_REVIEWS_LOOKUP_LIMIT = 100;

/**
 * Rendered only for COMPLETED bookings. The review API exposes no
 * `booking_id` filter, so the customer's most recent reviews are matched
 * client-side to avoid offering a duplicate review. The backend remains the
 * source of truth and will reject duplicates regardless.
 */
export default function BookingReviewSection({
  booking,
}: BookingReviewSectionProps) {
  const t = useTranslations("customer_reviews");

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const lookupQuery = useMemo(() => {
    const query = new MyReviewQuery();
    query.page = 1;
    query.limit = MY_REVIEWS_LOOKUP_LIMIT;
    query.sort_by = "created_at";
    query.sort_order = "DESC";
    return query;
  }, []);

  const { data, isLoading } = useMyReviews(lookupQuery);

  const existingReview = data?.data?.items.find(
    (review) => review.booking_id === booking.id
  );

  const hotel = booking.hotels?.[0];

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fff8e6] text-[#b38200] dark:bg-[#febb02]/15 dark:text-[#febb02]">
            {existingReview ? (
              <Star className="h-5 w-5 fill-current" />
            ) : (
              <MessageSquare className="h-5 w-5" />
            )}
          </span>

          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#003580] dark:text-white">
              {existingReview
                ? t("booking_prompt.reviewed_title")
                : t("booking_prompt.title")}
            </h2>
            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {existingReview
                ? t("booking_prompt.reviewed_description")
                : t("booking_prompt.description", {
                    hotel: hotel?.name?.trim() || t("hotel"),
                  })}
            </p>

            {existingReview && (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <ReviewStars rating={existingReview.rating} showValue />
                <p className="line-clamp-2 text-sm text-[#262626] dark:text-gray-200">
                  {existingReview.comment}
                </p>
              </div>
            )}
          </div>
        </div>

        {isLoading ? (
          <Skeleton className="h-10 w-40 shrink-0" />
        ) : existingReview ? (
          <Button
            nativeButton={false}
            render={<Link href="/customer/reviews" />}
            variant="outline"
            className="shrink-0 border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            {t("booking_prompt.view_my_reviews")}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="shrink-0 bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            <Star className="mr-2 h-4 w-4" />
            {t("booking_prompt.cta")}
          </Button>
        )}
      </div>

      {!existingReview && (
        <CreateReviewDialog
          bookingId={booking.id}
          hotelId={hotel?.id}
          hotelName={hotel?.name}
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
        />
      )}
    </section>
  );
}
