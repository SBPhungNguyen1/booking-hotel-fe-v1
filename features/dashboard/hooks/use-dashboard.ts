import { useQuery } from "@tanstack/react-query";
import dashboardApi from "../api/dashboard.api";
import { AdminDashboardQuery } from "../types/admin-dashboard.type";
import { PartnerDashboardQuery } from "../types/partner-dashboard.type";

export const ADMIN_DASHBOARD_QUERY_KEY = "admin-dashboard";
export const PARTNER_DASHBOARD_QUERY_KEY = "partner-dashboard";

export const useDashboard = () => {
  // Admin dashboard
  const useAdminDashboard = (query?: AdminDashboardQuery) =>
    useQuery({
      queryKey: [ADMIN_DASHBOARD_QUERY_KEY, query],
      queryFn: () => dashboardApi.getAdminDashboard(query),
    });

  // Partner dashboard
  const usePartnerDashboard = (query?: PartnerDashboardQuery) =>
    useQuery({
      queryKey: [PARTNER_DASHBOARD_QUERY_KEY, query],
      queryFn: () => dashboardApi.getPartnerDashboard(query),
    });

  return {
    useAdminDashboard,
    usePartnerDashboard,
  };
};
