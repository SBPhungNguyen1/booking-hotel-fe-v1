import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import type {
  loginFormValues,
  RegisterFormValues,
  LogoutRequest,
} from "../types/auth.type";

import authApi from "../api/auth.api";
import { showErrorToast } from "@/utils/show-error-toast";
import { AuthService } from "@/api/auth-service";
import { clearAuthSession } from "../session/auth-session";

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

/**
 * Single logout path used by every header/sidebar. It invalidates user-scoped
 * query caches, clears the normalized session store and tokens immediately,
 * and only then navigates to /login.
 */
export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (data: LogoutRequest) => authApi.logout(data),
  });

  const logout = (options: { redirectTo?: string } = {}) => {
    const refreshToken = AuthService.getRefreshToken();

    // End the local session and update every header/sidebar immediately. The
    // backend logout call is best-effort and must not delay the UI.
    clearAuthSession();
    queryClient.clear();
    router.replace(options.redirectTo ?? "/login");

    if (refreshToken) {
      mutate({ refresh_token: refreshToken });
    }
  };

  return { logout, isPending };
};

export default useAuth;
