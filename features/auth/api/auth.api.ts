import axiosClient from "@/api/axios-client";
import type {
  loginFormValues,
  LoginResponse,
  RegisterFormValues,
  RegisterResponse,
  LogoutRequest,
  LogoutResponse,
} from "../types/auth.type";

const authApi = {
  login: async (data: loginFormValues): Promise<LoginResponse> => {
    const response = await axiosClient.post<LoginResponse>(
      "/api/auth/login",
      data
    );

    return response.data;
  },

  register: async (data: RegisterFormValues): Promise<RegisterResponse> => {
    const response = await axiosClient.post<RegisterResponse>(
      "/api/auth/register",
      data
    );

    return response.data;
  },

  logout: async (data: LogoutRequest): Promise<LogoutResponse> => {
    const response = await axiosClient.post<LogoutResponse>(
      "/api/auth/logout",
      data
    );

    return response.data;
  },
};

export default authApi;
