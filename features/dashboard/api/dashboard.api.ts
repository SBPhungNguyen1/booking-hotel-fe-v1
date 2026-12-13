import axiosClient from "@/api/axios-client";
import {
  AdminDashboardQuery,
  AdminDashboardResponse,
} from "../types/admin-dashboard.type";
import {
  PartnerDashboardQuery,
  PartnerDashboardResponse,
} from "../types/partner-dashboard.type";

const dashboardApi = {
  // GET /api/admin/dashboard
  getAdminDashboard: async (
    query?: AdminDashboardQuery
  ): Promise<AdminDashboardResponse> => {
    const response = await axiosClient.get<AdminDashboardResponse>(
      "/api/admin/dashboard",
      { params: query }
    );

    return response.data;
  },

  // GET /api/partner/dashboard
  getPartnerDashboard: async (
    query?: PartnerDashboardQuery
  ): Promise<PartnerDashboardResponse> => {
    const response = await axiosClient.get<PartnerDashboardResponse>(
      "/api/partner/dashboard",
      { params: query }
    );

    return response.data;
  },
};

export default dashboardApi;
