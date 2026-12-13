"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import Link from "next/link";
import { Eye, MoreHorizontal } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";
import type { RefundData } from "../../../types/refund.type";
import { RefundStatusBadge } from "../../RefundStatusBadge";

type TFunction = ReturnType<typeof useTranslations>;

interface AdminRefundListColumnsOptions {
  t: TFunction;
  locale: string;
  onView: (refund: RefundData) => void;
}

const ADMIN_REFUNDS_URI = "/admin/refunds";
const ADMIN_BOOKINGS_URI = "/admin/bookings";

export const getAdminRefundListColumns = ({
  t,
  locale,
  onView,
}: AdminRefundListColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  RefundData
>[] => [
  {
    id: "refund_id",
    header: () => t("refund_id"),
    cell: ({ row }) => {
      const refund = row.original;

      return (
        <Link
          href={`${ADMIN_REFUNDS_URI}/${refund.id}`}
          title={refund.id}
          className="block max-w-44 truncate font-mono text-xs font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
        >
          {refund.id}
        </Link>
      );
    },
  },

  {
    id: "booking_id",
    header: () => t("booking_id"),
    cell: ({ row }) => {
      const refund = row.original;

      return (
        <Link
          href={`${ADMIN_BOOKINGS_URI}/${refund.booking_id}`}
          title={refund.booking_id}
          className="block max-w-44 truncate font-mono text-xs text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
        >
          {refund.booking_id}
        </Link>
      );
    },
  },

  {
    id: "payment_id",
    header: () => t("payment_id"),
    cell: ({ row }) => (
      <span
        title={row.original.payment_id}
        className="block max-w-44 truncate font-mono text-xs text-[#1a1a1a] dark:text-gray-100"
      >
        {row.original.payment_id}
      </span>
    ),
  },

  {
    id: "amount",
    header: () => t("amount"),
    cell: ({ row }) => (
      <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
        {formatBookingMoney(row.original.amount, row.original.currency)}
      </span>
    ),
  },

  {
    id: "status",
    header: () => t("detail.fields.status"),
    cell: ({ row }) => <RefundStatusBadge status={row.original.status} />,
  },

  {
    id: "reason",
    header: () => t("reason"),
    cell: ({ row }) => (
      <span
        title={row.original.reason || undefined}
        className="block max-w-56 truncate text-sm text-[#1a1a1a] dark:text-gray-100"
      >
        {row.original.reason?.trim() ? (
          row.original.reason
        ) : (
          <span className="text-[#868686]">—</span>
        )}
      </span>
    ),
  },

  {
    id: "requested_at",
    header: () => t("requested_at"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {formatBookingDateTime(row.original.requested_at, locale)}
      </span>
    ),
  },

  {
    id: "processed_at",
    header: () => t("processed_at"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {row.original.processed_at ? (
          formatBookingDateTime(row.original.processed_at, locale)
        ) : (
          <span className="text-[#868686]">—</span>
        )}
      </span>
    ),
  },

  {
    id: "actions",
    header: () => <span className="sr-only">{t("action")}</span>,
    cell: ({ row }) => {
      const refund = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => onView(refund)}>
              <Eye className="mr-2 h-4 w-4" />
              {t("view_details")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
