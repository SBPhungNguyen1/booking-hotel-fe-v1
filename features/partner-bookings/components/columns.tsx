"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { useTranslations } from "next-intl";
import Link from "next/link";
import { CalendarDays, MoreHorizontal, Users, XCircle } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { tableFeaturesConfig } from "@/components/table/config/table-features";
import { formatAvailabilityDate } from "@/features/room-availability/utils/room-availability-format";
import {
  formatBookingDateTime,
  formatBookingMoney,
  isBookingCancellable,
} from "@/features/bookings/utils/booking-format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/features/bookings/components/BookingStatusBadges";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";

type TFunction = ReturnType<typeof useTranslations>;

interface PartnerBookingListColumnsOptions {
  t: TFunction;
  locale: string;
  onView: (booking: BookingCreateData) => void;
  onCancel: (booking: BookingCreateData) => void;
}

const PARTNER_BOOKINGS_URI = "/partner/bookings";

export const getPartnerBookingListColumns = ({
  t,
  locale,
  onView,
  onCancel,
}: PartnerBookingListColumnsOptions): ColumnDef<
  typeof tableFeaturesConfig,
  BookingCreateData
>[] => [
  {
    id: "booking_code",
    header: () => t("booking_code"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <Link
          href={`${PARTNER_BOOKINGS_URI}/${booking.id}`}
          className="font-mono text-base font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
        >
          {booking.booking_code}
        </Link>
      );
    },
  },

  {
    id: "hotel",
    header: () => t("hotel"),
    cell: ({ row }) => {
      const hotelName = row.original.hotels?.[0]?.name;

      return (
        <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
          {hotelName ?? <span className="text-[#868686]">—</span>}
        </span>
      );
    },
  },

  {
    id: "guest",
    header: () => t("guest"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <div className="min-w-0">
          <div className="text-sm text-[#1a1a1a] dark:text-gray-100">
            {booking.guest_name}
          </div>
          {booking.guest_email && (
            <div className="truncate text-xs text-[#595959] dark:text-gray-400">
              {booking.guest_email}
            </div>
          )}
        </div>
      );
    },
  },

  {
    id: "stay_dates",
    header: () => t("stay_dates"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <div className="text-sm whitespace-nowrap text-[#1a1a1a] dark:text-gray-100">
          {formatAvailabilityDate(booking.check_in_date, locale)} →{" "}
          {formatAvailabilityDate(booking.check_out_date, locale)}
        </div>
      );
    },
  },

  {
    id: "rooms",
    header: () => t("rooms"),
    cell: ({ row }) => {
      const roomCount = (row.original.items ?? []).reduce(
        (total, item) => total + (item.quantity ?? 0),
        0
      );

      return (
        <span className="text-sm text-[#1a1a1a] dark:text-gray-100">
          {roomCount > 0 ? roomCount : <span className="text-[#868686]">—</span>}
        </span>
      );
    },
  },

  {
    id: "guests",
    header: () => t("guests"),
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
    header: () => t("total_amount"),
    cell: ({ row }) => {
      const booking = row.original;

      return (
        <span className="text-sm font-medium whitespace-nowrap text-[#1a1a1a] dark:text-gray-100">
          {formatBookingMoney(booking.total_amount, booking.currency)}
        </span>
      );
    },
  },

  {
    id: "status",
    header: () => t("status"),
    cell: ({ row }) => <BookingStatusBadge status={row.original.status} />,
  },

  {
    id: "payment_status",
    header: () => t("payment_status"),
    cell: ({ row }) => {
      const booking = row.original;

      if (!booking.payment_status) {
        return <span className="text-sm text-[#868686]">—</span>;
      }

      return <PaymentStatusBadge status={booking.payment_status} />;
    },
  },

  {
    accessorKey: "created_at",
    header: () => t("created_at"),
    cell: ({ row }) => (
      <span className="text-sm whitespace-nowrap text-[#595959] dark:text-gray-400">
        {formatBookingDateTime(row.original.created_at, locale)}
      </span>
    ),
  },

  {
    id: "actions",
    header: () => <span className="sr-only">{t("status")}</span>,
    cell: ({ row }) => {
      const booking = row.original;
      const cancellable = isBookingCancellable(booking);

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#0071c2] hover:bg-[#ebf3ff] dark:hover:bg-white/10"
            aria-label={t("view_details")}
          >
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => onView(booking)}>
              <CalendarDays className="mr-2 h-4 w-4" />
              {t("view_details")}
            </DropdownMenuItem>

            {cancellable && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onCancel(booking)}
                  className="text-[#d4111e] focus:text-[#d4111e]"
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  {t("cancel_booking")}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
