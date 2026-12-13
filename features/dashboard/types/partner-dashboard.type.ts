import { DataResponse } from "@/types/data-response.type";

// GET /api/partner/dashboard
export interface PartnerDashboardQuery {
  from?: string;
  to?: string;
}

export interface PartnerDashboardPeriod {
  from: string;
  to: string;
  timezone: string;
}

export interface PartnerDashboardRevenueAmount {
  currency: string;
  amount: string;
}

export interface PartnerDashboardOverview {
  total_hotels: number;
  active_hotels: number;
  total_bookings: number;
  period_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  period_successful_payments: number;
  period_revenue: PartnerDashboardRevenueAmount[];
}

export type PartnerDashboardHotelStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";

export interface PartnerDashboardHotelStatusCount {
  status: PartnerDashboardHotelStatus;
  count: number;
}

export interface PartnerDashboardHotels {
  total: number;
  active: number;
  by_status: PartnerDashboardHotelStatusCount[];
}

export type PartnerDashboardBookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "EXPIRED";

export interface PartnerDashboardBookingStatusCount {
  status: PartnerDashboardBookingStatus;
  count: number;
}

export interface PartnerDashboardBookingByDate {
  date: string;
  count: number;
}

export interface PartnerDashboardHotelPerformance {
  hotel_id: string;
  hotel_name: string;
  bookings: number;
  revenue: PartnerDashboardRevenueAmount[];
}

export interface PartnerDashboardBookings {
  total_in_period: number;
  by_status: PartnerDashboardBookingStatusCount[];
  by_date: PartnerDashboardBookingByDate[];
  by_hotel: PartnerDashboardHotelPerformance[];
}

export type PartnerDashboardPaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "REFUNDED";

export type PartnerDashboardPaymentMethod = "MOCK" | "CASH" | "STRIPE" | "MOMO";

export interface PartnerDashboardPaymentStatusCount {
  status: PartnerDashboardPaymentStatus;
  count: number;
}

export interface PartnerDashboardPaymentMethodCount {
  method: PartnerDashboardPaymentMethod;
  count: number;
}

export interface PartnerDashboardSuccessfulPaymentByCurrency {
  currency: string;
  count: number;
}

export interface PartnerDashboardPayments {
  by_status: PartnerDashboardPaymentStatusCount[];
  by_method: PartnerDashboardPaymentMethodCount[];
  successful_by_currency: PartnerDashboardSuccessfulPaymentByCurrency[];
}

export interface PartnerDashboardRevenueByDate {
  date: string;
  amounts: PartnerDashboardRevenueAmount[];
}

export interface PartnerDashboardRevenueByMonth {
  month: string;
  amounts: PartnerDashboardRevenueAmount[];
}

export interface PartnerDashboardRevenue {
  by_currency: PartnerDashboardRevenueAmount[];
  by_date: PartnerDashboardRevenueByDate[];
  by_month: PartnerDashboardRevenueByMonth[];
  by_hotel: PartnerDashboardHotelPerformance[];
}

export interface PartnerDashboardRecentBooking {
  id: string;
  booking_code: string;
  status: PartnerDashboardBookingStatus;
  payment_status: PartnerDashboardPaymentStatus | null;
  customer_name: string;
  hotel_id: string;
  hotel_name: string;
  check_in_date: string;
  check_out_date: string;
  total_amount: string;
  currency: string;
  created_at: string;
}

export interface PartnerDashboardTopHotel {
  hotel_id: string;
  hotel_name: string;
  bookings: number;
  revenue: PartnerDashboardRevenueAmount[];
}

export interface PartnerDashboardData {
  period: PartnerDashboardPeriod;
  overview: PartnerDashboardOverview;
  hotels: PartnerDashboardHotels;
  bookings: PartnerDashboardBookings;
  payments: PartnerDashboardPayments;
  revenue: PartnerDashboardRevenue;
  recent_bookings: PartnerDashboardRecentBooking[];
  top_hotels: PartnerDashboardTopHotel[];
}

export type PartnerDashboardResponse = DataResponse<PartnerDashboardData>;
