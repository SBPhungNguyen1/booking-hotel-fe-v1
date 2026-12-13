"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import ReviewRatingInput from "@/components/reviews/ReviewRatingInput";
import { showErrorToast } from "@/utils/show-error-toast";

import { useUpdateReview } from "../hooks/use-review";
import { ReviewUpdateSchema, type ReviewData } from "../types/review.type";
import { invalidatePublicReviewQueries } from "@/features/public-reviews/utils/public-review-invalidation";

interface EditReviewDialogProps {
  review: ReviewData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditReviewDialog({
  review,
  open,
  onOpenChange,
}: EditReviewDialogProps) {
  const t = useTranslations("customer_reviews");
  const tc = useTranslations("common");
  const queryClient = useQueryClient();

  const { mutateAsync, isPending } = useUpdateReview();

  const [rating, setRating] = useState(review.rating);
  const [comment, setComment] = useState(review.comment);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    onOpenChange(nextOpen);
  };

  const handleSubmit = async () => {
    if (isPending) return;

    const parsed = ReviewUpdateSchema.safeParse({
      rating,
      comment: comment.trim(),
    });

    if (!parsed.success) {
      const hasRatingIssue = parsed.error.issues.some(
        (issue) => issue.path[0] === "rating"
      );
      setValidationError(
        hasRatingIssue
          ? t("validation.rating_required")
          : t("validation.comment_required")
      );
      return;
    }

    setValidationError(null);

    try {
      await mutateAsync({
        id: review.id,
        data: {
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        },
      });

      toast.add({
        type: "success",
        description: t("edit.success"),
        priority: "high",
      });

      invalidatePublicReviewQueries(queryClient, review.hotel_id);
      onOpenChange(false);
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 border-b px-6 py-5">
          <DialogTitle className="text-[#003580] dark:text-white">
            {t("edit.title")}
          </DialogTitle>
          <DialogDescription>{t("edit.description")}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="space-y-2">
            <Label>{t("fields.rating")}</Label>
            <ReviewRatingInput
              value={rating}
              onChange={(value) => {
                setRating(value);
                if (validationError) setValidationError(null);
              }}
              disabled={isPending}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-review-comment">{t("fields.comment")}</Label>
            <Textarea
              id="edit-review-comment"
              value={comment}
              disabled={isPending}
              rows={5}
              placeholder={t("edit.comment_placeholder")}
              onChange={(event) => {
                setComment(event.target.value);
                if (validationError) setValidationError(null);
              }}
              className="min-h-32"
            />
          </div>

          {validationError && (
            <p className="text-xs font-medium text-destructive">
              {validationError}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#e7e7e7] px-6 py-4 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            {tc("actions.cancel")}
          </Button>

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
                {t("edit.saving")}
              </>
            ) : (
              t("edit.submit")
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
