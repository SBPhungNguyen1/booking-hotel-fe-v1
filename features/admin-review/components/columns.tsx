"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import Link from "next/link";
import { Eye, MoreHorizontal, Trash2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ReviewAvatar from "@/components/reviews/ReviewAvatar";
import ReviewStars from "@/components/reviews/ReviewStars";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import { formatBookingDateTime } from "@/features/bookings/utils/booking-format";
import type { ReviewData } from "@/features/reviews/types/review.type";

type TFunction = ReturnType<typeof useTranslations>;

interface AdminReviewListColumnsOptions {
  t: TFunction;
  locale: string;
  onView: (review: ReviewData) => void;
  onDelete: (review: ReviewData) => void;
}

const ADMIN_REVIEWS_URI = "/admin/reviews";
const ADMIN_HOTELS_URI = "/admin/hotels";

export const getAdminReviewListColumns = ({
  t,
  locale,
  onView,
  onDelete,
}: AdminReviewListColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  ReviewData
>[] => [
  {
    id: "review_id",
    header: () => t("review_id"),
    cell: ({ row }) => (
      <Link
        href={`${ADMIN_REVIEWS_URI}/${row.original.id}`}
        title={row.original.id}
        className="block max-w-44 truncate font-mono text-xs font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
      >
        {row.original.id}
      </Link>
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
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
              {customer.display_name}
            </p>
            <p
              title={customer.id}
              className="truncate font-mono text-xs text-[#595959] dark:text-gray-400"
            >
              {customer.id}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    id: "hotel",
    header: () => t("hotel"),
    cell: ({ row }) => (
      <Link
        href={`${ADMIN_HOTELS_URI}/${row.original.hotel_id}`}
        className="block max-w-48 truncate text-sm font-medium text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
      >
        {row.original.hotel?.name ?? row.original.hotel_id}
      </Link>
    ),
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
    cell: ({ row }) => {
      const review = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => onView(review)}>
              <Eye className="mr-2 h-4 w-4" />
              {t("view_details")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(review)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {t("delete_review")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
