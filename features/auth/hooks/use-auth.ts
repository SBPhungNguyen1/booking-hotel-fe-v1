import { useMutation } from "@tanstack/react-query";
import type {
  loginFormValues,
  RegisterFormValues,
  LogoutRequest,
} from "../types/auth.type";

import authApi from "../api/auth.api";
import { showErrorToast } from "@/utils/show-error-toast";

const useAuth = () => {
  // POST /api/auth/login
  const useAuthLogin = () => {
    return useMutation({
      mutationFn: (data: loginFormValues) => authApi.login(data),
      onError: showErrorToast,
    });
  };

  // POST /api/auth/register
  const useAuthRegister = () => {
    return useMutation({
      mutationFn: (data: RegisterFormValues) => authApi.register(data),
      onError: showErrorToast,
    });
  };

  // POST /api/auth/logout
  const useAuthLogout = () => {
    return useMutation({
      mutationFn: (data: LogoutRequest) => authApi.logout(data),
      onError: showErrorToast,
    });
  };

  return {
    useAuthLogin,
    useAuthRegister,
    useAuthLogout,
  };
};

export default useAuth;
