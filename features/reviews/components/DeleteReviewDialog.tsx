"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";
import { showErrorToast } from "@/utils/show-error-toast";

import { useDeleteReview } from "../hooks/use-review";
import type { ReviewData } from "../types/review.type";
import { invalidatePublicReviewQueries } from "@/features/public-reviews/utils/public-review-invalidation";

interface DeleteReviewDialogProps {
  review: ReviewData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DeleteReviewDialog({
  review,
  open,
  onOpenChange,
}: DeleteReviewDialogProps) {
  const t = useTranslations("customer_reviews");
  const queryClient = useQueryClient();

  const { mutateAsync, isPending } = useDeleteReview();

  const handleConfirm = async () => {
    if (isPending) return;

    try {
      await mutateAsync(review.id);

      toast.add({
        type: "success",
        description: t("delete.success"),
        priority: "high",
      });

      invalidatePublicReviewQueries(queryClient, review.hotel_id);
      onOpenChange(false);
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <DeleteConfirmAlert
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={handleConfirm}
      isLoading={isPending}
      title={t("delete.title")}
      description={t("delete.description")}
    />
  );
}
