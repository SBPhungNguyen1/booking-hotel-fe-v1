"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import { MessageSquareReply, MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ReviewAvatar from "@/components/reviews/ReviewAvatar";
import ReviewStars from "@/components/reviews/ReviewStars";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import { formatBookingDateTime } from "@/features/bookings/utils/booking-format";
import type { ReviewData } from "@/features/reviews/types/review.type";

type TFunction = ReturnType<typeof useTranslations>;

interface PartnerReviewListColumnsOptions {
  t: TFunction;
  locale: string;
  onView: (review: ReviewData) => void;
}

export const getPartnerReviewListColumns = ({
  t,
  locale,
  onView,
}: PartnerReviewListColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  ReviewData
>[] => [
  {
    id: "review_id",
    header: () => t("review_id"),
    cell: ({ row }) => (
      <span
        title={row.original.id}
        className="block max-w-44 truncate font-mono text-xs font-bold text-[#1a1a1a] dark:text-gray-100"
      >
        {row.original.id}
      </span>
    ),
  },
  {
    id: "customer",
    header: () => t("customer"),
    cell: ({ row }) => {
      const customer = row.original.customer;

      return (
        <div className="flex min-w-0 items-center gap-2">
          <ReviewAvatar
            displayName={customer.display_name}
            avatarUrl={customer.avatar_url}
            size="sm"
          />
          <span className="truncate text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
            {customer.display_name}
          </span>
        </div>
      );
    },
  },
  {
    id: "rating",
    header: () => t("rating"),
    cell: ({ row }) => <ReviewStars rating={row.original.rating} showValue />,
  },
  {
    id: "comment",
    header: () => t("comment"),
    cell: ({ row }) => {
      const comment = row.original.comment?.trim();

      return (
        <span
          title={comment || undefined}
          className="block max-w-64 truncate text-sm text-[#1a1a1a] dark:text-gray-100"
        >
          {comment || <span className="text-[#868686]">—</span>}
        </span>
      );
    },
  },
  {
    id: "reply_status",
    header: () => t("reply_status"),
    cell: ({ row }) =>
      row.original.partner_reply ? (
        <Badge
          variant="secondary"
          className="rounded-[3px] bg-[#e7f6ec] text-[#1a7f3c] hover:bg-[#e7f6ec] dark:bg-green-500/15 dark:text-green-300"
        >
          {t("replied")}
        </Badge>
      ) : (
        <Badge
          variant="secondary"
          className="rounded-[3px] bg-[#fff8e6] text-[#7a5b00] hover:bg-[#fff8e6] dark:bg-[#febb02]/15 dark:text-[#ffd873]"
        >
          {t("not_replied")}
        </Badge>
      ),
  },
  {
    id: "created_at",
    header: () => t("created_at"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {formatBookingDateTime(row.original.created_at, locale)}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">{t("action")}</span>,
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
          aria-label={t("action")}
        >
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onClick={() => onView(row.original)}>
            <MessageSquareReply className="mr-2 h-4 w-4" />
            {t("view_details")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
