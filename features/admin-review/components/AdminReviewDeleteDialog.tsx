"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import { invalidatePublicReviewQueries } from "@/features/public-reviews/utils/public-review-invalidation";
import type { ReviewData } from "@/features/reviews/types/review.type";
import { useAdminReview } from "../hooks/use-admin-review";

interface AdminReviewDeleteDialogProps {
  review: ReviewData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export default function AdminReviewDeleteDialog({
  review,
  open,
  onOpenChange,
  onDeleted,
}: AdminReviewDeleteDialogProps) {
  const t = useTranslations("admin_reviews");
  const queryClient = useQueryClient();

  const { useAdminReviewDelete } = useAdminReview();
  const { mutateAsync, isPending } = useAdminReviewDelete();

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
      onDeleted?.();
    } catch {
      // The mutation hook surfaces the error through showErrorToast.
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
