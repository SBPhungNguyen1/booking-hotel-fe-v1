"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import DashboardSection from "@/features/dashboard/components/DashboardSection";
import {
  formatDashboardDate,
  formatDashboardDateTime,
  formatRevenueAmount,
} from "@/features/partner-dashboard/utils/partner-dashboard-formatters";
import type {
  PartnerDashboardData,
  PartnerDashboardTopHotel,
} from "@/features/dashboard/types/partner-dashboard.type";

type PartnerDashboardRecentActivityProps = {
  data: PartnerDashboardData;
};

export default function PartnerDashboardRecentActivity({
  data,
}: PartnerDashboardRecentActivityProps) {
  const t = useTranslations("partner_dashboard");
  const tBookingStatus = useTranslations("customer_booking");
  const tPaymentStatus = useTranslations("customer_booking");

  const recentBookings = data.recent_bookings ?? [];
  const topHotels = data.top_hotels ?? [];

  return (
    <>
      <DashboardSection
        title={t("recent_bookings_title")}
        action={
          <Link
            href="/partner/bookings"
            className="text-sm font-medium text-[#0071c2] hover:underline"
          >
            {t("view_all_bookings")}
          </Link>
        }
      >
        {recentBookings.length > 0 ? (
          <ul className="space-y-2">
            {recentBookings.map((booking) => (
              <li
                key={booking.id}
                className="rounded-md border border-[#e7e7e7] p-3 dark:border-white/10"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/partner/bookings/${booking.id}`}
                    className="font-semibold text-[#003580] dark:text-gray-50"
                  >
                    {booking.booking_code}
                  </Link>
                  <span className="text-sm text-[#595959] dark:text-gray-400">
                    {tBookingStatus(`status.${booking.status}`)}
                  </span>
                </div>
                <div className="mt-1 text-sm text-[#595959] dark:text-gray-400">
                  {booking.customer_name} · {booking.hotel_name}
                </div>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#595959] dark:text-gray-400">
                  <span>
                    {formatDashboardDate(booking.check_in_date)} →{" "}
                    {formatDashboardDate(booking.check_out_date)}
                  </span>
                  <span>
                    {tBookingStatus("fields.created_at")}:{" "}
                    {formatDashboardDateTime(booking.created_at)}
                  </span>
                  <span>
                    {booking.payment_status
                      ? tPaymentStatus(
                          `payment_status.${booking.payment_status}`
                        )
                      : t("not_available")}
                  </span>
                  <span>
                    {formatRevenueAmount({
                      currency: booking.currency,
                      amount: booking.total_amount,
                    })}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("empty_description")}
          </p>
        )}
      </DashboardSection>

      <DashboardSection
        title={t("top_hotels_title")}
        action={
          <Link
            href="/partner/hotels"
            className="text-sm font-medium text-[#0071c2] hover:underline"
          >
            {t("view_all_hotels")}
          </Link>
        }
      >
        {topHotels.length > 0 ? (
          <ul className="space-y-2">
            {topHotels.map((hotel: PartnerDashboardTopHotel) => (
              <li
                key={hotel.hotel_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#e7e7e7] p-3 dark:border-white/10"
              >
                <span className="font-semibold text-[#003580] dark:text-gray-50">
                  {hotel.hotel_name}
                </span>
                <span className="text-sm text-[#595959] dark:text-gray-400">
                  {hotel.bookings} {t("top_hotels_bookings")}
                </span>
                <span className="text-sm text-[#595959] dark:text-gray-400">
                  {(hotel.revenue ?? []).length > 0
                    ? (hotel.revenue ?? [])
                        .map((entry) => formatRevenueAmount(entry))
                        .join(" · ")
                    : t("not_available")}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#595959] dark:text-gray-400">
            {t("empty_description")}
          </p>
        )}
      </DashboardSection>
    </>
  );
}
