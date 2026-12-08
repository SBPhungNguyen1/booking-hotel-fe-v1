import axiosClient from "@/api/axios-client";
import type { loginFormValues, LoginResponse } from "../types/auth.type";

const authApi = {
  login: async (data: loginFormValues): Promise<LoginResponse> => {
    const response = await axiosClient.post<LoginResponse>(
      "/api/auth/login",
      data
    );
    console.log("authApi.login", response);

    return response.data;
  },
};

export default authApi;
