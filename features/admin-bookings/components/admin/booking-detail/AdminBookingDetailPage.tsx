"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  History,
  Info,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  formatAvailabilityDate,
  getStayNights,
} from "@/features/room-availability/utils/room-availability-format";
import BookingItemsSection from "@/features/booking-items/components/BookingItemsSection";

import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/features/bookings/components/BookingStatusBadges";
import CancellationPolicySnapshot from "@/features/bookings/components/CancellationPolicySnapshot";

import { useAdminBooking } from "@/features/admin-bookings/hooks/use-admin-booking";
import type { BookingCreateData } from "@/features/bookings/types/booking.type";
import { availableTargetStatuses } from "@/features/admin-bookings/utils/admin-booking-eligibility";
import AdminBookingUpdateStatusDialog from "../booking-status/AdminBookingUpdateStatusDialog";

const ADMIN_BOOKINGS_URI = "/admin/bookings";

interface PaymentRecord {
  id?: string;
  amount?: string;
  currency?: string;
  status?: string;
  payment_method?: string;
  transaction_id?: string;
  paid_at?: string;
}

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

export default function AdminBookingDetailPage() {
  const t = useTranslations("admin_booking");
  const tBookingStatus = useTranslations("customer_booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const params = useParams<{ bookingId: string }>();
  const bookingId = params.bookingId ?? "";

  const [statusDialog, setStatusDialog] = useState<{
    open: boolean;
  } | null>(null);

  const { useAdminBookingDetail } = useAdminBooking();
  const { data, isLoading, isError, refetch } = useAdminBookingDetail(bookingId);
  const booking: BookingCreateData | undefined = data?.data;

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
              render={<Link href={ADMIN_BOOKINGS_URI} />}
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
  const partnerName = booking.partners?.[0]?.business_name;
  const nights = getStayNights(booking.check_in_date, booking.check_out_date);
  const targets = availableTargetStatuses(booking);
  const payments: PaymentRecord[] = Array.isArray(booking.payments)
    ? (booking.payments as PaymentRecord[])
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={ADMIN_BOOKINGS_URI}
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

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("detail.fields.customer_id")}:{" "}
            <span className="font-mono text-xs">{booking.customer_id}</span>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {targets.length > 0 && (
            <Button
              type="button"
              onClick={() =>
                setStatusDialog({ open: true })
              }
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {t("update_status")}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <BookingItemsSection
            bookingId={bookingId}
            currency={booking.currency}
            initialItems={booking.items}
            title={t("detail.booking_items")}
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
            {booking.status_history.length === 0 ? (
              <p className="text-sm text-[#595959] dark:text-gray-400">
                {t("detail.no_history")}
              </p>
            ) : (
              <ol className="relative space-y-4 border-l border-[#d1d9e6] pl-5 dark:border-white/15">
                {booking.status_history.map((entry) => {
                  const oldStatus = entry.old_status?.trim().toUpperCase();
                  const knownOldStatus = oldStatus
                    ? [
                        "PENDING",
                        "CONFIRMED",
                        "CANCELLED",
                        "COMPLETED",
                        "EXPIRED",
                      ].includes(oldStatus)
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
                                ? tBookingStatus(`status.${oldStatus}`)
                                : entry.old_status ?? oldStatus,
                            })}
                          </span>
                        )}
                        {entry.changed_by && (
                          <span className="text-xs text-[#595959] dark:text-gray-400">
                            {t("detail.fields.changed_by")}: {entry.changed_by}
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
              <InfoRow label={t("detail.fields.booking_code")}>
                <span className="font-mono">{booking.booking_code}</span>
              </InfoRow>
              <InfoRow label={t("detail.fields.booking_id")}>
                <span className="font-mono text-xs">{booking.id}</span>
              </InfoRow>
              <InfoRow label={t("detail.fields.status")}>
                <BookingStatusBadge status={booking.status} />
              </InfoRow>
              <InfoRow label={t("detail.fields.payment_status")}>
                {booking.payment_status ? (
                  <PaymentStatusBadge status={booking.payment_status} />
                ) : (
                  EMPTY_VALUE
                )}
              </InfoRow>
              <InfoRow label={t("detail.fields.created_at")}>
                {formatBookingDateTime(booking.created_at, locale)}
              </InfoRow>
              <InfoRow label={t("detail.fields.updated_at")}>
                {formatBookingDateTime(booking.updated_at, locale)}
              </InfoRow>
              {booking.special_requests?.trim() && (
                <InfoRow label={t("detail.fields.special_requests")}>
                  <span className="whitespace-pre-line">
                    {booking.special_requests}
                  </span>
                </InfoRow>
              )}
            </dl>
          </DetailSection>

          <DetailSection
            icon={<UserRound className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.customer_information")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.guest_name")}>
                {booking.guest_name || EMPTY_VALUE}
              </InfoRow>
              <InfoRow label={t("detail.fields.guest_email")}>
                <span className="break-all">{booking.guest_email || EMPTY_VALUE}</span>
              </InfoRow>
              <InfoRow label={t("detail.fields.guest_phone")}>
                {booking.guest_phone || EMPTY_VALUE}
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<Building2 />}
            title={t("detail.hotel_partner_information")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.hotel_name")}>
                {hotelName || EMPTY_VALUE}
              </InfoRow>
              {booking.hotels?.[0]?.id && (
                <InfoRow label={t("detail.fields.hotel_id")}>
                  <span className="font-mono text-xs">
                    {booking.hotels[0].id}
                  </span>
                </InfoRow>
              )}
              <InfoRow label={t("detail.fields.partner_name")}>
                {partnerName || EMPTY_VALUE}
              </InfoRow>
              {booking.partners?.[0]?.id && (
                <InfoRow label={t("detail.fields.partner_id")}>
                  <span className="font-mono text-xs">
                    {booking.partners[0].id}
                  </span>
                </InfoRow>
              )}
            </dl>
          </DetailSection>

          <DetailSection
            icon={<CalendarDays className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.stay_information")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.check_in_date")}>
                {formatAvailabilityDate(booking.check_in_date, locale)}
              </InfoRow>
              <InfoRow label={t("detail.fields.check_out_date")}>
                {formatAvailabilityDate(booking.check_out_date, locale)}
              </InfoRow>
              <InfoRow label={t("detail.fields.nights")}>
                <span className="inline-flex items-center gap-1.5">
                  {nights > 0
                    ? t("quote.nights_count", { count: nights })
                    : EMPTY_VALUE}
                </span>
              </InfoRow>
              <InfoRow label={t("detail.fields.guests")}>
                {t("quote.guests_summary", {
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
              <InfoRow label={t("detail.fields.subtotal")}>
                {formatBookingMoney(booking.subtotal, booking.currency)}
              </InfoRow>
              <InfoRow label={t("detail.fields.discount")}>
                −{formatBookingMoney(booking.discount_amount, booking.currency)}
              </InfoRow>
              <InfoRow label={t("detail.fields.cancellation_fee")}>
                {formatBookingMoney(booking.cancellation_fee, booking.currency)}
              </InfoRow>
              <InfoRow label={t("detail.fields.refundable_amount")}>
                {formatBookingMoney(
                  booking.refundable_amount,
                  booking.currency
                )}
              </InfoRow>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm">
                <dt className="font-bold text-[#003580] dark:text-white">
                  {t("detail.fields.total")}
                </dt>
                <dd className="text-lg font-bold text-[#003580] dark:text-white">
                  {formatBookingMoney(booking.total_amount, booking.currency)}
                </dd>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-sm text-[#595959] dark:text-gray-400">
                <dt>{t("detail.fields.currency")}</dt>
                <dd>{booking.currency}</dd>
              </div>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<Wallet className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.payment_information")}
          >
            {payments.length === 0 ? (
              <p className="text-sm text-[#595959] dark:text-gray-400">
                {t("detail.no_payments")}
              </p>
            ) : (
              <div className="space-y-3">
                {payments.map((payment, index) => (
                  <article
                    key={
                      payment.id ??
                      payment.transaction_id ??
                      `payment-${index}`
                    }
                    className="rounded-md border border-[#e7e7e7] bg-white p-3 dark:border-white/10 dark:bg-[#1c1f26]"
                  >
                    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm">
                      {payment.id && (
                        <>
                          <dt className="text-[#595959] dark:text-gray-400">
                            {tc("fields.id")}
                          </dt>
                          <dd className="font-mono text-xs">
                            {payment.id}
                          </dd>
                        </>
                      )}
                      {payment.amount && (
                        <>
                          <dt className="text-[#595959] dark:text-gray-400">
                            {t("detail.fields.subtotal")}
                          </dt>
                          <dd className="font-medium text-[#1a1a1a] dark:text-gray-50">
                            {formatBookingMoney(
                              payment.amount,
                              payment.currency ?? booking.currency
                            )}
                          </dd>
                        </>
                      )}
                      {payment.status && (
                        <>
                          <dt className="text-[#595959] dark:text-gray-400">
                            {t("detail.fields.payment_status")}
                          </dt>
                          <dd>
                            <PaymentStatusBadge status={payment.status} />
                          </dd>
                        </>
                      )}
                      {payment.payment_method && (
                        <>
                          <dt className="text-[#595959] dark:text-gray-400">
                            {t("detail.fields.payment_method")}
                          </dt>
                          <dd className="text-[#1a1a1a] dark:text-gray-50">
                            {payment.payment_method}
                          </dd>
                        </>
                      )}
                      {payment.transaction_id && (
                        <>
                          <dt className="text-[#595959] dark:text-gray-400">
                            {t("detail.fields.transaction_id")}
                          </dt>
                          <dd className="font-mono text-xs">
                            {payment.transaction_id}
                          </dd>
                        </>
                      )}
                      {payment.paid_at && (
                        <>
                          <dt className="text-[#595959] dark:text-gray-400">
                            {t("detail.fields.paid_at")}
                          </dt>
                          <dd className="text-[#1a1a1a] dark:text-gray-50">
                            {formatBookingDateTime(payment.paid_at, locale)}
                          </dd>
                        </>
                      )}
                    </dl>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-[#e7e7e7] pt-2 text-sm text-[#595959] dark:text-gray-400 dark:border-white/10">
              <dt>{t("detail.fields.payment_status")}</dt>
              <dd>
                {booking.payment_status ? (
                  <PaymentStatusBadge status={booking.payment_status} />
                ) : (
                  EMPTY_VALUE
                )}
              </dd>
            </div>
          </DetailSection>
        </div>
      </div>

      {statusDialog && (
        <AdminBookingUpdateStatusDialog
          booking={booking}
          open={statusDialog.open}
          onOpenChange={(open) =>
            setStatusDialog(open ? { open: true } : null)
          }
          onConfirmed={() => void refetch()}
        />
      )}
    </div>
  );
}
