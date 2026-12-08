import { useMutation } from "@tanstack/react-query";
import { loginFormValues } from "../types/auth.type";
import authApi from "../api/auth.api";
import { showErrorToast } from "@/utils/show-error-toast";

const useAuth = () => {
  const useAuthLogin = () => {
    return useMutation({
      mutationFn: (data: loginFormValues) => authApi.login(data),
      onError: showErrorToast,
    });
  };

  return {
    useAuthLogin,
  };
};

export default useAuth;
