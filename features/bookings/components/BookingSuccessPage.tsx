"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  RefreshCw,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { formatAvailabilityDate } from "@/features/room-availability/utils/room-availability-format";
import BookingPaymentSection from "@/features/payments/components/BookingPaymentSection";

import { useBooking } from "../hooks/use-booking";
import { formatBookingMoney } from "../utils/booking-format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "./BookingStatusBadges";

export default function BookingSuccessPage() {
  const t = useTranslations("customer_booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const params = useParams<{ bookingId: string }>();
  const bookingId = params.bookingId ?? "";

  const { useBookingDetail } = useBooking();
  const { data, isLoading, isError, refetch } = useBookingDetail(bookingId);
  const booking = data?.data;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-10">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-[#a80d18] dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {t("success.load_error")}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button type="button" variant="outline" onClick={() => void refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>

            <Button
              nativeButton={false}
              render={<Link href="/customer/bookings" />}
              variant="outline"
              className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("success.my_bookings")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const hotelName = booking.hotels?.[0]?.name;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#008009] dark:text-emerald-300" />
        <h1 className="mt-3 text-2xl font-bold text-[#003580] dark:text-white">
          {t("success.title")}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#595959] dark:text-gray-400">
          {t("success.description")}
        </p>
      </div>

      <section className="mt-6 rounded-md border border-[#e7e7e7] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7e7e7] pb-4 dark:border-white/10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
              {t("fields.booking_code")}
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-[#1a1a1a] dark:text-gray-50">
              {booking.booking_code}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            {booking.payment_status && (
              <PaymentStatusBadge status={booking.payment_status} />
            )}
          </div>
        </div>

        <dl className="mt-4 space-y-3 text-sm">
          {hotelName && (
            <div className="flex items-start gap-2">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                  {t("fields.hotel")}
                </dt>
                <dd className="mt-0.5 font-medium text-[#1a1a1a] dark:text-gray-50">
                  {hotelName}
                </dd>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                {t("fields.stay_dates")}
              </dt>
              <dd className="mt-0.5 font-medium text-[#1a1a1a] dark:text-gray-50">
                {formatAvailabilityDate(booking.check_in_date, locale)} →{" "}
                {formatAvailabilityDate(booking.check_out_date, locale)}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0071c2]" />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                {t("fields.guest")}
              </dt>
              <dd className="mt-0.5 font-medium text-[#1a1a1a] dark:text-gray-50">
                {booking.guest_name} · {booking.guest_email}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-5 border-t border-[#e7e7e7] pt-4 dark:border-white/10">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
            {t("success.selected_rooms")}
          </h2>
          <ul className="mt-2 space-y-3 text-sm">
            {(booking.items ?? []).map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-2"
              >
                <span className="min-w-0">
                  <span className="block font-medium text-[#262626] dark:text-gray-200">
                    {item.room_name_snapshot}
                  </span>
                  <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[#595959] dark:text-gray-400">
                    <span>
                      {t("fields.quantity")}: {item.quantity}
                    </span>
                    <span>
                      {t("fields.unit_price")}:{" "}
                      {formatBookingMoney(
                        item.unit_price_snapshot,
                        booking.currency
                      )}
                    </span>
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-xs text-[#595959] dark:text-gray-400">
                    {t("fields.subtotal")}
                  </span>
                  <span className="font-semibold text-[#1a1a1a] dark:text-gray-50">
                    {formatBookingMoney(item.subtotal, booking.currency)}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-[#e7e7e7] pt-3 dark:border-white/10">
            <span className="font-bold text-[#003580] dark:text-white">
              {t("fields.total")}
            </span>
            <span className="text-lg font-bold text-[#003580] dark:text-white">
              {formatBookingMoney(booking.total_amount, booking.currency)}
            </span>
          </div>
        </div>
      </section>

      <div className="mt-6">
        <BookingPaymentSection booking={booking} />
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
        <Button
          nativeButton={false}
          render={<Link href="/hotels" />}
          variant="outline"
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
        >
          {t("success.view_hotels")}
        </Button>

        <Button
          nativeButton={false}
          render={<Link href="/customer/bookings" />}
          variant="outline"
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
        >
          {t("success.my_bookings")}
        </Button>

        <Button
          nativeButton={false}
          render={<Link href={`/customer/bookings/${booking.id}`} />}
          className="bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          {t("success.view_detail")}
        </Button>
      </div>
    </div>
  );
}
