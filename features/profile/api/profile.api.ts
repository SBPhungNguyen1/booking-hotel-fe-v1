import axiosClient from "@/api/axios-client";

import type {
  ProfileResponse,
  ProfileUpdateFormValues,
  ProfileUpdateResponse,
  ProfileChangePasswordFormValues,
  ProfileChangePasswordResponse,
} from "../types/profile.type";

const profileApi = {
  // GET /api/profiles/me
  getMe: async (): Promise<ProfileResponse> => {
    const response = await axiosClient.get<ProfileResponse>("/api/profiles/me");
    return response.data;
  },

  // PATCH /api/profiles/me
  updateMe: async (
    data: ProfileUpdateFormValues
  ): Promise<ProfileUpdateResponse> => {
    const response = await axiosClient.patch<ProfileUpdateResponse>(
      "/api/profiles/me",
      data
    );
    return response.data;
  },

  // PATCH /api/profiles/change-password
  changePassword: async (
    data: ProfileChangePasswordFormValues
  ): Promise<ProfileChangePasswordResponse> => {
    const response = await axiosClient.patch<ProfileChangePasswordResponse>(
      "/api/profiles/change-password",
      data
    );
    return response.data;
  },
};

export default profileApi;
