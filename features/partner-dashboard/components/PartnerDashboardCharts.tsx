"use client";

import { useTranslations } from "next-intl";

import DashboardBarChart from "@/features/dashboard/components/DashboardBarChart";
import DashboardDistribution from "@/features/dashboard/components/DashboardDistribution";
import DashboardEmptyState from "@/features/dashboard/components/DashboardEmptyState";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import {
  buildBookingTrend,
  formatCount,
  formatRevenueAmount,
  formatRevenueTotal,
  groupRevenueByDate,
  groupRevenueByMonth,
  sumRevenueAmounts,
} from "@/features/partner-dashboard/utils/partner-dashboard-formatters";
import type { PartnerDashboardData } from "@/features/dashboard/types/partner-dashboard.type";

type PartnerDashboardChartsProps = {
  data: PartnerDashboardData;
};

export default function PartnerDashboardCharts({ data }: PartnerDashboardChartsProps) {
  const t = useTranslations("partner_dashboard");
  const tBookingStatus = useTranslations("customer_booking");
  const tHotelStatus = useTranslations("hotel_status");

  const bookingTrend = buildBookingTrend(data.bookings?.by_date);
  const revenueByDate = groupRevenueByDate(data.revenue?.by_date);
  const revenueByMonth = groupRevenueByMonth(data.revenue?.by_month);
  const revenueByCurrency = sumRevenueAmounts(data.revenue?.by_currency).map(
    (total) => ({
      label: total.currency,
      value: total.total,
    })
  );
  const bookingStatusData = (data.bookings?.by_status ?? []).map((item) => ({
    label: tBookingStatus(`status.${item.status}`),
    value: item.count,
  }));
  const paymentStatusData = (data.payments?.by_status ?? []).map((item) => ({
    label: tBookingStatus(`payment_status.${item.status}`),
    value: item.count,
  }));
  const paymentMethodData = (data.payments?.by_method ?? []).map((item) => ({
    label: t(`payment_methods.${item.method}`),
    value: item.count,
  }));
  const successfulByCurrencyData = (
    data.payments?.successful_by_currency ?? []
  ).map((item) => ({
    label: item.currency,
    value: item.count,
  }));
  const hotelStatusData = (data.hotels?.by_status ?? []).map((item) => ({
    label: tHotelStatus(`${item.status}`),
    value: item.count,
  }));
  const hotelPerformance = data.bookings?.by_hotel ?? [];

  const emptyState = (
    <DashboardEmptyState
      title={t("empty_title")}
      description={t("empty_description")}
    />
  );

  return (
    <>
      <DashboardSection title={t("charts.booking_trend")}>
        {bookingTrend.length > 0 ? (
          <DashboardBarChart data={bookingTrend} />
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.revenue_trend")}>
        {Object.keys(revenueByDate).length > 0 ? (
          <div className="space-y-4">
            {Object.entries(revenueByDate).map(([currency, points]) => (
              <div key={currency}>
                <h3 className="text-xs font-semibold text-[#003580] dark:text-white">
                  {`${t("charts.revenue_trend")} (${currency})`}
                </h3>
                <DashboardBarChart
                  data={points}
                  valueFormat={(value) =>
                    formatRevenueTotal({ currency, total: value })
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.revenue_by_month")}>
        {Object.keys(revenueByMonth).length > 0 ? (
          <div className="space-y-4">
            {Object.entries(revenueByMonth).map(([currency, points]) => (
              <div key={currency}>
                <h3 className="text-xs font-semibold text-[#003580] dark:text-white">
                  {`${t("charts.revenue_by_month")} (${currency})`}
                </h3>
                <DashboardBarChart
                  data={points}
                  valueFormat={(value) =>
                    formatRevenueTotal({ currency, total: value })
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.revenue_by_currency")}>
        {revenueByCurrency.length > 0 ? (
          <DashboardBarChart
            data={revenueByCurrency}
            valueFormat={(value, datum) =>
              formatRevenueTotal({ currency: datum.label, total: value })
            }
          />
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.booking_status")}>
        {bookingStatusData.length > 0 ? (
          <DashboardDistribution data={bookingStatusData} valueFormat={formatCount} />
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.payment_status")}>
        {paymentStatusData.length > 0 ? (
          <DashboardDistribution data={paymentStatusData} valueFormat={formatCount} />
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.payment_method")}>
        {paymentMethodData.length > 0 ? (
          <DashboardDistribution data={paymentMethodData} valueFormat={formatCount} />
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.successful_payments_by_currency")}>
        {successfulByCurrencyData.length > 0 ? (
          <DashboardDistribution
            data={successfulByCurrencyData}
            valueFormat={formatCount}
          />
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.hotel_status")}>
        {hotelStatusData.length > 0 ? (
          <DashboardDistribution data={hotelStatusData} valueFormat={formatCount} />
        ) : (
          emptyState
        )}
      </DashboardSection>

      <DashboardSection title={t("charts.hotel_performance")}>
        {hotelPerformance.length > 0 ? (
          <ul className="space-y-2">
            {hotelPerformance.map((hotel) => (
              <li
                key={hotel.hotel_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#e7e7e7] p-3 dark:border-white/10"
              >
                <span className="font-semibold text-[#003580] dark:text-gray-50">
                  {hotel.hotel_name}
                </span>
                <span className="text-sm text-[#595959] dark:text-gray-400">
                  {hotel.bookings}{" "}
                  {t("hotel_performance_bookings")}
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
          emptyState
        )}
      </DashboardSection>
    </>
  );
}
