"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  Loader2,
  MessageSquareReply,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import ReviewAvatar from "@/components/reviews/ReviewAvatar";
import ReviewStars from "@/components/reviews/ReviewStars";
import { formatBookingDateTime } from "@/features/bookings/utils/booking-format";
import { invalidatePublicReviewQueries } from "@/features/public-reviews/utils/public-review-invalidation";
import type { ReviewData } from "@/features/reviews/types/review.type";

import { usePartnerReview } from "../hooks/use-partner-review";
import { PartnerReviewReplySchema } from "../types/partner-review.type";

interface PartnerReviewDetailDialogProps {
  reviewId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export default function PartnerReviewDetailDialog({
  reviewId,
  open,
  onOpenChange,
}: PartnerReviewDetailDialogProps) {
  const t = useTranslations("partner_reviews");
  const tc = useTranslations("common");
  const locale = useLocale();
  const queryClient = useQueryClient();

  const { usePartnerReviewDetail, usePartnerReviewReply } = usePartnerReview();
  const { data, isLoading, isFetching, isError, refetch } =
    usePartnerReviewDetail(reviewId);
  const { mutateAsync: submitReply, isPending } = usePartnerReviewReply();

  const review: ReviewData | undefined = data?.data;

  const [editedReply, setEditedReply] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const reply = editedReply ?? review?.partner_reply ?? "";

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    onOpenChange(nextOpen);
  };

  const handleSubmit = async () => {
    if (isPending || !review) return;

    const parsed = PartnerReviewReplySchema.safeParse({
      partner_reply: reply.trim(),
    });

    if (!parsed.success) {
      setValidationError(t("detail.validation.reply_required"));
      return;
    }

    setValidationError(null);

    try {
      await submitReply({ id: review.id, data: parsed.data });

      toast.add({
        type: "success",
        description: t("detail.success"),
        priority: "high",
      });

      invalidatePublicReviewQueries(queryClient, review.hotel_id);
      onOpenChange(false);
    } catch {
      // The mutation hook surfaces the error through showErrorToast.
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 border-b px-6 py-5 dark:border-white/10">
          <DialogTitle className="text-[#003580] dark:text-white">
            {t("detail.title")}
          </DialogTitle>
          <DialogDescription>{t("detail.description")}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : isError || !review ? (
            <div className="space-y-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {t("detail.load_error")}
              </p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
                disabled={isFetching}
                className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                />
                {tc("actions.retry")}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <ReviewAvatar
                    displayName={review.customer.display_name}
                    avatarUrl={review.customer.avatar_url}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
                      {review.customer.display_name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-[#595959] dark:text-gray-400">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {t("created_at")}:{" "}
                      {formatBookingDateTime(review.created_at, locale)}
                    </p>
                  </div>
                </div>

                <ReviewStars rating={review.rating} showValue />
              </div>

              <div className="rounded-md border border-[#e7e7e7] p-4 dark:border-white/10">
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#262626] dark:text-gray-200">
                  {review.comment?.trim()
                    ? review.comment
                    : t("detail.no_comment")}
                </p>
              </div>

              <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
                <InfoRow label={t("hotel")}>
                  <Link
                    href={`/partner/hotels/${review.hotel_id}`}
                    className="inline-flex items-center gap-1.5 font-medium text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                  >
                    <Building2 className="h-4 w-4" />
                    {review.hotel?.name ?? review.hotel_id}
                  </Link>
                </InfoRow>

                <InfoRow label={t("detail.booking_id")}>
                  <Link
                    href={`/partner/bookings/${review.booking_id}`}
                    className="break-all font-mono text-xs font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                  >
                    {review.booking_id}
                  </Link>
                </InfoRow>
              </dl>

              {review.partner_reply && (
                <div className="rounded-[3px] border-l-4 border-[#0071c2] bg-[#f2f8fd] p-3 dark:bg-[#0071c2]/10">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#003580] dark:text-[#6bb9f0]">
                    <MessageSquareReply className="h-4 w-4" />
                    {t("detail.existing_reply")}
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-[#262626] dark:text-gray-200">
                    {review.partner_reply}
                  </p>
                  {review.replied_at && (
                    <p className="mt-1 text-xs text-[#595959] dark:text-gray-400">
                      {t("detail.replied_at", {
                        date: formatBookingDateTime(review.replied_at, locale),
                      })}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="partner-review-reply">
                  {t("detail.reply_label")}
                </Label>
                <Textarea
                  id="partner-review-reply"
                  value={reply}
                  disabled={isPending}
                  rows={5}
                  placeholder={t("detail.reply_placeholder")}
                  onChange={(event) => {
                    setEditedReply(event.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  className="min-h-32"
                />
                <p className="text-xs text-[#595959] dark:text-gray-400">
                  {t("detail.reply_hint")}
                </p>

                {validationError && (
                  <p className="text-xs font-medium text-destructive">
                    {validationError}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#e7e7e7] px-6 py-4 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            {t("detail.close")}
          </Button>

          {review && !isError && (
            <Button
              type="button"
              disabled={isPending}
              aria-busy={isPending}
              onClick={() => void handleSubmit()}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("detail.submitting")}
                </>
              ) : review.partner_reply ? (
                t("detail.update_reply")
              ) : (
                t("detail.submit_reply")
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
