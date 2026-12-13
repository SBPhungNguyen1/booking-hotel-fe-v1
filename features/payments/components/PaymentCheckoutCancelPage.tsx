"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { usePaymentResult } from "../hooks/use-payment-result";
import BookingPaymentSection from "./BookingPaymentSection";
import { PaymentInfoRows } from "./PaymentSummary";

/**
 * Stripe cancel landing page (backend-configured STRIPE_CANCEL_URL:
 * /bookings/payment/cancel, returned to without query parameters).
 *
 * Cancelling checkout does not by itself mean the payment FAILED, so this
 * page shows the real state fetched from the backend when a payment is
 * known, and only offers a new payment attempt through the shared payment
 * section when the backend rules permit one (BookingPaymentSection checks
 * the booking status, expiry, and existing attempts). Nothing is created
 * automatically on mount or refresh.
 */
export default function PaymentCheckoutCancelPage() {
  const t = useTranslations("customer_booking");
  const tc = useTranslations("common");

  const {
    payment,
    booking,
    bookingId,
    hasContext,
    isLoadingPayment,
    isPaymentError,
    refetchAll,
  } = usePaymentResult();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);

    try {
      await refetchAll();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="text-center">
        <AlertTriangle className="mx-auto h-14 w-14 text-[#7a5b00] dark:text-[#ffd873]" />
        <h1 className="mt-3 text-2xl font-bold text-[#003580] dark:text-white">
          {t("payment_result.cancel_title")}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#595959] dark:text-gray-400">
          {t("payment_result.cancel_description")}
        </p>
      </div>

      {hasContext && isLoadingPayment ? (
        <div className="mt-6 space-y-5">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : hasContext && isPaymentError ? (
        <div className="mt-6 rounded-md border border-[#e7e7e7] bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-[#a80d18] dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {t("payment_result.load_error")}
          </p>

          <div className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleRefresh()}
              disabled={isRefreshing}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {tc("actions.retry")}
            </Button>
          </div>
        </div>
      ) : (
        <>
          {payment && (
            <section className="mt-6 rounded-md border border-[#e7e7e7] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]">
              <PaymentInfoRows payment={payment} />

              <div className="mt-4 flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isRefreshing}
                  aria-busy={isRefreshing}
                  onClick={() => void handleRefresh()}
                  className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
                >
                  {isRefreshing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("payment_result.refresh_status")}
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      {t("payment_result.refresh_status")}
                    </>
                  )}
                </Button>
              </div>
            </section>
          )}

          {booking && (
            <div className="mt-6">
              <BookingPaymentSection booking={booking} showHistory={false} />
            </div>
          )}
        </>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
        <Button
          nativeButton={false}
          render={<Link href="/customer/bookings" />}
          variant="outline"
          className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("payment_result.go_my_bookings")}
        </Button>

        {bookingId && (
          <Button
            nativeButton={false}
            render={<Link href={`/customer/bookings/${bookingId}`} />}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {t("payment_result.view_booking")}
          </Button>
        )}
      </div>
    </div>
  );
}
