"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  MoreHorizontal,
  Users,
  XCircle,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import { formatAvailabilityDate } from "@/features/room-availability/utils/room-availability-format";
import { formatBookingMoney } from "@/features/bookings/utils/booking-format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/features/bookings/components/BookingStatusBadges";
import { availableTargetStatuses } from "@/features/admin-bookings/utils/admin-booking-eligibility";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";

type TFunction = ReturnType<typeof useTranslations>;

interface AdminBookingListColumnsOptions {
  t: TFunction;
  tList: TFunction;
  onView: (booking: BookingCreateData) => void;
  onUpdateStatus: (booking: BookingCreateData) => void;
}

const ADMIN_BOOKINGS_URI = "/admin/bookings";

export const getAdminBookingListColumns = ({
  t,
  tList,
  onView,
  onUpdateStatus,
}: AdminBookingListColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  BookingCreateData
>[] => [
  {
    id: "booking_code",
    header: () => tList("booking_code"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <Link
          href={`${ADMIN_BOOKINGS_URI}/${booking.id}`}
          className="font-mono text-base font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
        >
          {booking.booking_code}
        </Link>
      );
    },
  },

  {
    id: "hotel",
    header: () => tList("hotel"),
    cell: ({ row }) => {
      const hotelName = row.original.hotels?.[0]?.name;

      return (
        <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
          {hotelName ?? (
            <span className="text-[#868686]">—</span>
          )}
        </span>
      );
    },
  },

  {
    id: "customer",
    header: () => tList("customer"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <div className="min-w-0">
          <div className="text-sm text-[#1a1a1a] dark:text-gray-100">
            {booking.guest_name}
          </div>
          <div className="truncate font-mono text-xs text-[#595959] dark:text-gray-400">
            {booking.customer_id}
          </div>
        </div>
      );
    },
  },

  {
    id: "partner",
    header: () => tList("partner"),
    cell: ({ row }) => {
      const partnerName = row.original.partners?.[0]?.business_name;

      return (
        <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
          {partnerName ?? (
            <span className="text-[#868686]">—</span>
          )}
        </span>
      );
    },
  },

  {
    id: "stay_dates",
    header: () => tList("stay_dates"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <div className="text-sm text-[#1a1a1a] dark:text-gray-100">
          {formatAvailabilityDate(booking.check_in_date, "en")}{" "}
          →{" "}
          {formatAvailabilityDate(booking.check_out_date, "en")}
        </div>
      );
    },
  },

  {
    id: "rooms",
    header: () => tList("rooms"),
    cell: ({ row }) => {
      const booking = row.original;
      const roomCount = booking.items?.length ?? 0;

      return (
        <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
          {roomCount}
        </span>
      );
    },
  },

  {
    id: "guests",
    header: () => tList("guests"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <span className="flex items-center gap-1 text-sm text-[#1a1a1a] dark:text-gray-100">
          <Users className="h-3.5 w-3.5 shrink-0 text-[#0071c2]" />
          {booking.adults + booking.children}
        </span>
      );
    },
  },

  {
    id: "total_amount",
    header: () => tList("total_amount"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <span className="text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
          {formatBookingMoney(booking.total_amount, booking.currency)}
        </span>
      );
    },
  },

  {
    id: "status",
    header: () => tList("status"),
    cell: ({ row }) => <BookingStatusBadge status={row.original.status} />,
  },

  {
    id: "payment_status",
    header: () => tList("payment_status"),
    cell: ({ row }) => {
      const booking = row.original;

      if (!booking.payment_status) {
        return (
          <span className="text-sm text-[#868686]">—</span>
        );
      }

      return <PaymentStatusBadge status={booking.payment_status} />;
    },
  },

  {
    accessorKey: "created_at",
    header: () => tList("created_at"),
    cell: ({ row }) => (
      <span className="text-sm text-[#595959] dark:text-gray-400">
        {formatAvailabilityDate(row.original.created_at, "en")}
      </span>
    ),
  },

  {
    id: "actions",
    header: () => <span className="sr-only">{t("action")}</span>,
    cell: ({ row }) => {
      const booking = row.original;
      const targets = availableTargetStatuses(booking);

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("action")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => onView(booking)}>
              <CalendarDays className="mr-2 h-4 w-4" />
              {t("view_details")}
            </DropdownMenuItem>

            {targets.length > 0 && (
              <DropdownMenuSeparator />
            )}

            {targets.includes("CANCELLED") && (
              <DropdownMenuItem
                onClick={() => onUpdateStatus(booking)}
                className="text-[#d4111e] focus:text-[#d4111e]"
              >
                <XCircle className="mr-2 h-4 w-4" />
                {t("status_update.cancel")}
              </DropdownMenuItem>
            )}

            {targets.includes("COMPLETED") && (
              <DropdownMenuItem
                onClick={() => onUpdateStatus(booking)}
                className="text-[#0071c2] focus:text-[#0071c2]"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {t("status_update.confirm")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
