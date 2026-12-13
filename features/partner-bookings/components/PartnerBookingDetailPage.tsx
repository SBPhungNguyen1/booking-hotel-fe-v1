"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarDays,
  History,
  Info,
  Moon,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  formatAvailabilityDate,
  formatAvailabilityDateShort,
  getStayNights,
} from "@/features/room-availability/utils/room-availability-format";
import {
  formatBookingDateTime,
  formatBookingMoney,
  isBookingCancellable,
} from "@/features/bookings/utils/booking-format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/features/bookings/components/BookingStatusBadges";
import CancellationPolicySnapshot from "@/features/bookings/components/CancellationPolicySnapshot";

import { usePartnerBooking } from "../hooks/use-partner-booking";
import PartnerBookingPayments from "@/features/partner-payments/components/PartnerBookingPayments";
import PartnerBookingCancelDialog from "./PartnerBookingCancelDialog";

const PARTNER_BOOKINGS_URI = "/partner/bookings";

const KNOWN_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "EXPIRED",
];

function DetailSection({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        {icon}
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-1.5 text-sm">
      <dt className="text-[#595959] dark:text-gray-400">{label}</dt>
      <dd className="text-right font-medium text-[#1a1a1a] dark:text-gray-50">
        {children}
      </dd>
    </div>
  );
}

const EMPTY_VALUE = "—";

export default function PartnerBookingDetailPage() {
  const t = useTranslations("partner_booking");
  const tStatus = useTranslations("customer_booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const params = useParams<{ bookingId: string }>();
  const bookingId = params.bookingId ?? "";

  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const { usePartnerBookingDetail } = usePartnerBooking();
  const { data, isLoading, isError, refetch } =
    usePartnerBookingDetail(bookingId);
  const booking = data?.data;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-[#a80d18] dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {isError ? t("detail.load_error") : t("detail.not_found")}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>

            <Button
              nativeButton={false}
              render={<Link href={PARTNER_BOOKINGS_URI} />}
              variant="outline"
              className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("detail.back_to_bookings")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const hotelName = booking.hotels?.[0]?.name;
  const nights = getStayNights(booking.check_in_date, booking.check_out_date);
  const cancellable = isBookingCancellable(booking);
  const items = booking.items ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={PARTNER_BOOKINGS_URI}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("detail.back_to_bookings")}
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="break-all font-mono text-2xl font-bold text-[#003580] dark:text-white">
              {booking.booking_code}
            </h1>
            <BookingStatusBadge status={booking.status} />
            {booking.payment_status && (
              <PaymentStatusBadge status={booking.payment_status} />
            )}
          </div>
        </div>

        {cancellable && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsCancelOpen(true)}
            className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#a80d18]"
          >
            <XCircle className="mr-2 h-4 w-4" />
            {t("cancel_booking")}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <DetailSection
            icon={<BedDouble className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.booking_items")}
          >
            {items.length === 0 ? (
              <p className="text-sm text-[#595959] dark:text-gray-400">
                {t("detail.no_items")}
              </p>
            ) : (
              <div className="space-y-5">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-md border border-[#e7e7e7] p-4 dark:border-white/10"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-[#1a1a1a] dark:text-gray-50">
                          {item.room_name_snapshot}
                        </h3>

                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#595959] dark:text-gray-400">
                          <span>
                            {t("fields.quantity")}: {item.quantity}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-[#0071c2]" />
                            {t("detail.guests_summary", {
                              adults: item.adults,
                              children: item.children,
                            })}
                          </span>
                          <span>
                            {t("fields.unit_price")}:{" "}
                            {formatBookingMoney(
                              item.unit_price_snapshot,
                              booking.currency
                            )}
                          </span>
                        </p>
                      </div>

                      <p className="text-sm font-bold text-[#1a1a1a] dark:text-gray-50">
                        {formatBookingMoney(item.subtotal, booking.currency)}
                      </p>
                    </div>

                    <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#595959] dark:text-gray-400">
                      {t("detail.nightly_breakdown")}
                    </h4>

                    {(item.nights ?? []).length === 0 ? (
                      <p className="mt-2 text-sm text-[#595959] dark:text-gray-400">
                        {t("detail.no_nights")}
                      </p>
                    ) : (
                      <ul className="mt-2 divide-y divide-[#e7e7e7] dark:divide-white/10">
                        {item.nights.map((night) => (
                          <li
                            key={night.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                          >
                            <span className="font-medium text-[#262626] dark:text-gray-200">
                              {formatAvailabilityDateShort(
                                night.stay_date,
                                locale
                              )}
                            </span>
                            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span className="text-xs text-[#595959] dark:text-gray-400">
                                {formatBookingMoney(
                                  night.unit_price,
                                  booking.currency
                                )}{" "}
                                × {night.quantity}
                              </span>
                              <span className="font-semibold text-[#1a1a1a] dark:text-gray-50">
                                {formatBookingMoney(
                                  night.subtotal,
                                  booking.currency
                                )}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            )}
          </DetailSection>

          <PartnerBookingPayments
            bookingId={booking.id}
            bookingStatus={booking.status}
          />

          <DetailSection
            icon={<ShieldCheck className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.cancellation_policy")}
          >
            <CancellationPolicySnapshot
              snapshot={booking.cancellation_policy_snapshot}
            />
          </DetailSection>

          <DetailSection
            icon={<History className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.status_history")}
          >
            {(booking.status_history ?? []).length === 0 ? (
              <p className="text-sm text-[#595959] dark:text-gray-400">
                {t("detail.no_history")}
              </p>
            ) : (
              <ol className="relative space-y-4 border-l border-[#d1d9e6] pl-5 dark:border-white/15">
                {booking.status_history.map((entry) => {
                  const oldStatus = entry.old_status?.trim().toUpperCase();
                  const knownOldStatus = oldStatus
                    ? KNOWN_STATUSES.includes(oldStatus)
                    : false;

                  return (
                    <li key={entry.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-[#0071c2] bg-white dark:bg-[#1c1f26]"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <BookingStatusBadge status={entry.new_status} />
                        {oldStatus && (
                          <span className="text-xs text-[#595959] dark:text-gray-400">
                            {t("detail.status_from", {
                              status: knownOldStatus
                                ? tStatus(`status.${oldStatus}`)
                                : (entry.old_status ?? oldStatus),
                            })}
                          </span>
                        )}
                      </div>

                      {entry.note?.trim() && (
                        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
                          {entry.note}
                        </p>
                      )}

                      <p className="mt-0.5 text-xs text-[#595959] dark:text-gray-500">
                        {formatBookingDateTime(entry.created_at, locale)}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </DetailSection>
        </div>

        <div className="min-w-0 space-y-5">
          <DetailSection
            icon={<Info className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.overview")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("fields.booking_code")}>
                <span className="font-mono">{booking.booking_code}</span>
              </InfoRow>
              <InfoRow label={t("fields.booking_status")}>
                <BookingStatusBadge status={booking.status} />
              </InfoRow>
              <InfoRow label={t("fields.payment_status")}>
                {booking.payment_status ? (
                  <PaymentStatusBadge status={booking.payment_status} />
                ) : (
                  EMPTY_VALUE
                )}
              </InfoRow>
              <InfoRow label={t("fields.created_at")}>
                {formatBookingDateTime(booking.created_at, locale)}
              </InfoRow>
              <InfoRow label={t("fields.updated_at")}>
                {booking.updated_at
                  ? formatBookingDateTime(booking.updated_at, locale)
                  : EMPTY_VALUE}
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<Building2 className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.hotel_info")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("fields.hotel")}>
                {hotelName ?? EMPTY_VALUE}
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<UserRound className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.guest_info")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("fields.guest_name")}>
                {booking.guest_name || EMPTY_VALUE}
              </InfoRow>
              <InfoRow label={t("fields.guest_email")}>
                <span className="break-all">
                  {booking.guest_email || EMPTY_VALUE}
                </span>
              </InfoRow>
              <InfoRow label={t("fields.guest_phone")}>
                {booking.guest_phone || EMPTY_VALUE}
              </InfoRow>
              {booking.special_requests?.trim() && (
                <InfoRow label={t("fields.special_requests")}>
                  <span className="whitespace-pre-line">
                    {booking.special_requests}
                  </span>
                </InfoRow>
              )}
            </dl>
          </DetailSection>

          <DetailSection
            icon={<CalendarDays className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.stay_info")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("fields.check_in")}>
                {formatAvailabilityDate(booking.check_in_date, locale)}
              </InfoRow>
              <InfoRow label={t("fields.check_out")}>
                {formatAvailabilityDate(booking.check_out_date, locale)}
              </InfoRow>
              <InfoRow label={t("fields.nights")}>
                <span className="inline-flex items-center gap-1.5">
                  <Moon className="h-4 w-4 text-[#0071c2]" />
                  {nights > 0
                    ? tStatus("quote.nights_count", { count: nights })
                    : EMPTY_VALUE}
                </span>
              </InfoRow>
              <InfoRow label={t("fields.guests")}>
                {t("detail.guests_summary", {
                  adults: booking.adults,
                  children: booking.children,
                })}
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<Wallet className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.price_summary")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("fields.subtotal")}>
                {formatBookingMoney(booking.subtotal, booking.currency)}
              </InfoRow>
              <InfoRow label={t("fields.discount")}>
                −
                {formatBookingMoney(
                  booking.discount_amount,
                  booking.currency
                )}
              </InfoRow>
              <InfoRow label={t("fields.cancellation_fee")}>
                {formatBookingMoney(
                  booking.cancellation_fee,
                  booking.currency
                )}
              </InfoRow>
              <InfoRow label={t("fields.refundable_amount")}>
                {formatBookingMoney(
                  booking.refundable_amount,
                  booking.currency
                )}
              </InfoRow>
              <InfoRow label={t("fields.currency")}>
                {booking.currency || EMPTY_VALUE}
              </InfoRow>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm">
                <dt className="font-bold text-[#003580] dark:text-white">
                  {t("fields.total")}
                </dt>
                <dd className="text-lg font-bold text-[#003580] dark:text-white">
                  {formatBookingMoney(
                    booking.total_amount,
                    booking.currency
                  )}
                </dd>
              </div>
            </dl>
          </DetailSection>
        </div>
      </div>

      {cancellable && (
        <PartnerBookingCancelDialog
          booking={booking}
          open={isCancelOpen}
          onOpenChange={setIsCancelOpen}
          onCancelled={() => void refetch()}
        />
      )}
    </div>
  );
}
