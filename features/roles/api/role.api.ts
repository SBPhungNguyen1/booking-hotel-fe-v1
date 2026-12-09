import axiosClient from "@/api/axios-client";
import type {
  RoleQuery,
  RoleListResponse,
  RoleDetailResponse,
  RoleUpdateFormValues,
  RoleUpdateResponse,
} from "../types/role.type";

const roleApi = {
  // GET /api/roles
  getAll: async (params?: RoleQuery): Promise<RoleListResponse> => {
    const response = await axiosClient.get<RoleListResponse>("/api/roles", {
      params,
    });

    return response.data;
  },

  // GET /api/roles/:id
  getById: async (id: string): Promise<RoleDetailResponse> => {
    const response = await axiosClient.get<RoleDetailResponse>(
      `/api/roles/${id}`
    );

    return response.data;
  },

  // PATCH /api/roles/:id
  update: async (
    id: string,
    data: RoleUpdateFormValues
  ): Promise<RoleUpdateResponse> => {
    const response = await axiosClient.patch<RoleUpdateResponse>(
      `/api/roles/${id}`,
      data
    );

    return response.data;
  },
};

export default roleApi;
