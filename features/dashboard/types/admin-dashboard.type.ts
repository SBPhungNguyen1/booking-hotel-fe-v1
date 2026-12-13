import { DataResponse } from "@/types/data-response.type";

// Dashboard period
export interface DashboardPeriod {
  from: string;
  to: string;
  timezone: string;
}

// Revenue amount
export interface DashboardRevenueAmount {
  currency: string;
  amount: string;
}

// Admin dashboard overview
export interface AdminDashboardOverview {
  total_users: number;
  total_customers: number;
  total_partners: number;
  total_hotels: number;
  total_bookings: number;
  period_bookings: number;
  period_successful_payments: number;
  period_revenue: DashboardRevenueAmount[];
}

// Hotel statistics
export type DashboardHotelStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";

export interface DashboardHotelStatusCount {
  status: DashboardHotelStatus;
  count: number;
}

export interface AdminDashboardHotels {
  total: number;
  by_status: DashboardHotelStatusCount[];
}

// Booking statistics
export type DashboardBookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "EXPIRED";

export interface DashboardBookingStatusCount {
  status: DashboardBookingStatus;
  count: number;
}

export interface DashboardBookingByDate {
  date: string;
  count: number;
}

export interface AdminDashboardBookings {
  total_in_period: number;
  by_status: DashboardBookingStatusCount[];
  by_date: DashboardBookingByDate[];
}

// Payment statistics
export type DashboardPaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "REFUNDED";

export type DashboardPaymentMethod = "MOCK" | "CASH" | "STRIPE" | "MOMO";

export interface DashboardPaymentStatusCount {
  status: DashboardPaymentStatus;
  count: number;
}

export interface DashboardPaymentMethodCount {
  method: DashboardPaymentMethod;
  count: number;
}

export interface DashboardSuccessfulPaymentByCurrency {
  currency: string;
  count: number;
}

export interface AdminDashboardPayments {
  by_status: DashboardPaymentStatusCount[];
  by_method: DashboardPaymentMethodCount[];
  successful_by_currency: DashboardSuccessfulPaymentByCurrency[];
}

// Revenue statistics
export interface DashboardRevenueByDate {
  date: string;
  amounts: DashboardRevenueAmount[];
}

export interface DashboardRevenueByMonth {
  month: string;
  amounts: DashboardRevenueAmount[];
}

export interface AdminDashboardRevenue {
  by_currency: DashboardRevenueAmount[];
  by_date: DashboardRevenueByDate[];
  by_month: DashboardRevenueByMonth[];
}

// Recent bookings
export interface AdminDashboardRecentBooking {
  id: string;
  booking_code: string;
  status: DashboardBookingStatus;
  payment_status: DashboardPaymentStatus | null;
  customer_name: string;
  hotel_id: string;
  hotel_name: string;
  check_in_date: string;
  check_out_date: string;
  total_amount: string;
  currency: string;
  created_at: string;
}

// Top hotels
export interface AdminDashboardTopHotel {
  hotel_id: string;
  hotel_name: string;
  bookings: number;
  revenue: DashboardRevenueAmount[];
}

// Admin dashboard data
export interface AdminDashboardData {
  period: DashboardPeriod;
  overview: AdminDashboardOverview;
  hotels: AdminDashboardHotels;
  bookings: AdminDashboardBookings;
  payments: AdminDashboardPayments;
  revenue: AdminDashboardRevenue;
  recent_bookings: AdminDashboardRecentBooking[];
  top_hotels: AdminDashboardTopHotel[];
}

// GET /api/admin/dashboard
export interface AdminDashboardQuery {
  from?: string;
  to?: string;
}

export type AdminDashboardResponse = DataResponse<AdminDashboardData>;
