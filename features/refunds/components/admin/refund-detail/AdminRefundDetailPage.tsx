"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  CalendarClock,
  CheckCircle2,
  Link2,
  RefreshCw,
  RotateCcw,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { ApiError } from "@/lib/errors";
import {
  formatBookingDateTime,
  formatBookingMoney,
} from "@/features/bookings/utils/booking-format";
import { useAdminPayment } from "@/features/admin-payment/hooks/use-admin-payment";

import { useRefund } from "../../../hooks/use-refund";
import type { RefundData } from "../../../types/refund.type";
import {
  canConfirmRefund,
  canRefreshRefund,
  canRetryRefund,
} from "../../../utils/refund-eligibility";
import { RefundStatusBadge } from "../../RefundStatusBadge";
import AdminRefundConfirmDialog from "../refund-actions/AdminRefundConfirmDialog";
import AdminRefundRefreshDialog from "../refund-actions/AdminRefundRefreshDialog";
import AdminRefundRetryDialog from "../refund-actions/AdminRefundRetryDialog";

const ADMIN_REFUNDS_URI = "/admin/refunds";
const ADMIN_BOOKINGS_URI = "/admin/bookings";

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

const EMPTY_VALUE = "â€”";

export default function AdminRefundDetailPage() {
  const t = useTranslations("admin_refund");
  const tc = useTranslations("common");
  const locale = useLocale();

  const params = useParams<{ id: string }>();
  const refundId = params.id ?? "";

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [retryOpen, setRetryOpen] = useState(false);
  const [refreshOpen, setRefreshOpen] = useState(false);

  const { useRefundDetail } = useRefund();
  const { data, isLoading, isFetching, isError, error, refetch } =
    useRefundDetail(refundId);
  const refund: RefundData | undefined = data?.data;

  const { useAdminBookingPayments } = useAdminPayment();
  const paymentsQuery = useAdminBookingPayments(refund?.booking_id ?? "");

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

  if (isError || !refund) {
    const notFound =
      error instanceof ApiError && error.statusCode === 404;

    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-[#a80d18] dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {notFound ? t("detail.not_found") : t("detail.load_error")}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {!notFound && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void refetch()}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {tc("actions.retry")}
              </Button>
            )}

            <Button
              nativeButton={false}
              render={<Link href={ADMIN_REFUNDS_URI} />}
              variant="outline"
              className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("detail.back_to_refunds")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const paymentMethod =
    paymentsQuery.data?.data?.find(
      (payment) => payment.id === refund.payment_id
    )?.payment_method ?? undefined;

  const showConfirm = canConfirmRefund(refund, paymentMethod);
  const showRetry = canRetryRefund(refund, paymentMethod);
  const showRefresh = canRefreshRefund(refund, paymentMethod);

  const formatDateTime = (value: string | null | undefined) =>
    value ? formatBookingDateTime(value, locale) : EMPTY_VALUE;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={ADMIN_REFUNDS_URI}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071c2] hover:text-[#003580] hover:underline dark:text-[#6bb9f0]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("detail.back_to_refunds")}
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="break-all font-mono text-2xl font-bold text-[#003580] dark:text-white">
              {refund.id}
            </h1>
            <RefundStatusBadge status={refund.status} />
          </div>

          <p className="mt-1 text-base font-bold text-[#1a1a1a] dark:text-gray-50">
            {formatBookingMoney(refund.amount, refund.currency)}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-busy={isFetching}
            className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            {t("refresh")}
          </Button>

          {showConfirm && (
            <Button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {t("confirm.action")}
            </Button>
          )}

          {showRetry && (
            <Button
              type="button"
              onClick={() => setRetryOpen(true)}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              {t("retry.action")}
            </Button>
          )}

          {showRefresh && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setRefreshOpen(true)}
              className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff]"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {t("refresh_status.action")}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <DetailSection
            icon={<Wallet className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.overview")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.refund_id")}>
                <span className="break-all font-mono text-xs">{refund.id}</span>
              </InfoRow>
              <InfoRow label={t("detail.fields.status")}>
                <RefundStatusBadge status={refund.status} />
              </InfoRow>
              <InfoRow label={t("detail.fields.amount")}>
                {formatBookingMoney(refund.amount, refund.currency)}
              </InfoRow>
              <InfoRow label={t("detail.fields.currency")}>
                {refund.currency || EMPTY_VALUE}
              </InfoRow>
              <InfoRow label={t("detail.fields.reason")}>
                <span className="whitespace-pre-line">
                  {refund.reason?.trim() ? refund.reason : EMPTY_VALUE}
                </span>
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<Link2 className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.related_records")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.booking_id")}>
                <Link
                  href={`${ADMIN_BOOKINGS_URI}/${refund.booking_id}`}
                  className="break-all font-mono text-xs font-bold text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {refund.booking_id}
                </Link>
              </InfoRow>
              <InfoRow label={t("detail.fields.payment_id")}>
                <span className="break-all font-mono text-xs">
                  {refund.payment_id || EMPTY_VALUE}
                </span>
              </InfoRow>
            </dl>
          </DetailSection>
        </div>

        <div className="min-w-0 space-y-5">
          <DetailSection
            icon={<Banknote className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.provider_information")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.provider_refund_id")}>
                <span className="break-all font-mono text-xs">
                  {refund.provider_refund_id || EMPTY_VALUE}
                </span>
              </InfoRow>
              <InfoRow label={t("detail.fields.failure_reason")}>
                <span className="whitespace-pre-line">
                  {refund.failure_reason?.trim()
                    ? refund.failure_reason
                    : EMPTY_VALUE}
                </span>
              </InfoRow>
              <InfoRow label={t("detail.fields.processed_by_id")}>
                <span className="break-all font-mono text-xs">
                  {refund.processed_by_id || EMPTY_VALUE}
                </span>
              </InfoRow>
            </dl>
          </DetailSection>

          <DetailSection
            icon={<CalendarClock className="h-5 w-5 text-[#0071c2]" />}
            title={t("detail.timeline")}
          >
            <dl className="divide-y divide-[#e7e7e7] dark:divide-white/10">
              <InfoRow label={t("detail.fields.requested_at")}>
                {formatDateTime(refund.requested_at)}
              </InfoRow>
              <InfoRow label={t("detail.fields.processed_at")}>
                {formatDateTime(refund.processed_at)}
              </InfoRow>
              <InfoRow label={t("detail.fields.failed_at")}>
                {formatDateTime(refund.failed_at)}
              </InfoRow>
              <InfoRow label={t("detail.fields.created_at")}>
                {formatDateTime(refund.created_at)}
              </InfoRow>
              <InfoRow label={t("detail.fields.updated_at")}>
                {formatDateTime(refund.updated_at)}
              </InfoRow>
            </dl>
          </DetailSection>
        </div>
      </div>

      {showConfirm && (
        <AdminRefundConfirmDialog
          refund={refund}
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          onConfirmed={() => void refetch()}
        />
      )}

      {showRetry && (
        <AdminRefundRetryDialog
          refund={refund}
          open={retryOpen}
          onOpenChange={setRetryOpen}
          onConfirmed={() => void refetch()}
        />
      )}

      {showRefresh && (
        <AdminRefundRefreshDialog
          refund={refund}
          open={refreshOpen}
          onOpenChange={setRefreshOpen}
          onConfirmed={() => void refetch()}
        />
      )}
    </div>
  );
}
