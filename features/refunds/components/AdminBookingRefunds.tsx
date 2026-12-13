"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";

import { useRefund } from "../hooks/use-refund";
import { RefundStatusBadge } from "./RefundStatusBadge";

const ADMIN_REFUNDS_URI = "/admin/refunds";

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-1 text-sm">
      <dt className="text-[#595959] dark:text-gray-400">{label}</dt>
      <dd className="text-right font-medium text-[#1a1a1a] dark:text-gray-50">
        {children}
      </dd>
    </div>
  );
}

interface AdminBookingRefundsProps {
  bookingId: string;
}

export default function AdminBookingRefunds({
  bookingId,
}: AdminBookingRefundsProps) {
  const t = useTranslations("admin_refund");
  const tc = useTranslations("common");
  const locale = useLocale();

  const { useBookingRefunds } = useRefund();
  const refundsQuery = useBookingRefunds(bookingId);
  const refunds = refundsQuery.data?.data;

  return (
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#003580] dark:text-white">
        <Undo2 className="h-5 w-5 text-[#0071c2]" />
        {t("booking_history.title")}
      </h2>
      <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
        {t("booking_history.description")}
      </p>

      <div className="mt-4">
        {refundsQuery.isLoading ? (
          <div className="space-y-3" aria-busy="true">
            <p className="sr-only">{t("booking_history.loading")}</p>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : refundsQuery.isError ? (
          <div className="flex flex-col gap-3 rounded-[3px] bg-[#fff5f6] p-3 text-sm text-[#a80d18] dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {t("booking_history.load_error")}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refundsQuery.refetch()}
              className="w-fit shrink-0 border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>
          </div>
        ) : !refunds || refunds.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-[#d1d9e6] p-6 text-center dark:border-white/15">
            <Undo2 className="h-8 w-8 text-[#0071c2]" />
            <p className="text-sm font-semibold text-[#1a1a1a] dark:text-gray-50">
              {t("booking_history.empty_title")}
            </p>
            <p className="text-sm text-[#595959] dark:text-gray-400">
              {t("booking_history.empty_description")}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {refunds.map((refund) => (
              <li
                key={refund.id}
                className="rounded-md border border-[#e7e7e7] p-4 dark:border-white/10"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="min-w-0">
                    <Link
                      href={`${ADMIN_REFUNDS_URI}/${refund.id}`}
                      title={refund.id}
                      className="block max-w-full truncate font-mono text-xs font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                    >
                      {refund.id}
                    </Link>
                    <span className="mt-1 block text-lg font-bold text-[#003580] dark:text-white">
                      {formatBookingMoney(refund.amount, refund.currency)}
                    </span>
                  </span>
                  <RefundStatusBadge status={refund.status} />
                </div>

                <dl className="mt-3 divide-y divide-[#e7e7e7] dark:divide-white/10">
                  <InfoRow label={t("booking_history.fields.reason")}>
                    <span className="whitespace-pre-line">
                      {refund.reason?.trim() ? refund.reason : "—"}
                    </span>
                  </InfoRow>
                  <InfoRow label={t("booking_history.fields.requested_at")}>
                    {formatBookingDateTime(refund.requested_at, locale)}
                  </InfoRow>
                  <InfoRow label={t("booking_history.fields.processed_at")}>
                    {refund.processed_at
                      ? formatBookingDateTime(refund.processed_at, locale)
                      : "—"}
                  </InfoRow>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
