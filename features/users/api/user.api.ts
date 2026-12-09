import axiosClient from "@/api/axios-client";
import type {
  UserQuery,
  UserListResponse,
  UserCreateFormValues,
  UserCreateResponse,
  UserDetailResponse,
  UserUpdateFormValues,
  UserUpdateResponse,
  UserDeleteResponse,
} from "../types/user.type";

const userApi = {
  // GET /api/users
  getAll: async (params: UserQuery): Promise<UserListResponse> => {
    const response = await axiosClient.get<UserListResponse>("/api/users", {
      params,
    });

    return response.data;
  },

  // GET /api/users/:id
  getById: async (id: string): Promise<UserDetailResponse> => {
    const response = await axiosClient.get<UserDetailResponse>(
      `/api/users/${id}`
    );

    return response.data;
  },

  // POST /api/users
  create: async (data: UserCreateFormValues): Promise<UserCreateResponse> => {
    const response = await axiosClient.post<UserCreateResponse>(
      "/api/users",
      data
    );

    return response.data;
  },

  // PATCH /api/users/:id
  update: async (
    id: string,
    data: UserUpdateFormValues
  ): Promise<UserUpdateResponse> => {
    const response = await axiosClient.patch<UserUpdateResponse>(
      `/api/users/${id}`,
      data
    );

    return response.data;
  },

  // DELETE /api/users/:id
  delete: async (id: string): Promise<UserDeleteResponse> => {
    const response = await axiosClient.delete<UserDeleteResponse>(
      `/api/users/${id}`
    );

    return response.data;
  },
};

export default userApi;
