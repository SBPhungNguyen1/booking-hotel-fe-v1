import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  ProfileUpdateFormValues,
  ProfileChangePasswordFormValues,
} from "../types/profile.type";

import profileApi from "../api/profile.api";
import { showErrorToast } from "@/utils/show-error-toast";

export const PROFILE_QUERY_KEY = "profile";

export const useProfile = () => {
  const queryClient = useQueryClient();

  // GET /api/profiles/me
  const useProfileMe = () => {
    return useQuery({
      queryKey: [PROFILE_QUERY_KEY],
      queryFn: () => profileApi.getMe(),
    });
  };

  // PATCH /api/profiles/me
  const useProfileUpdateMe = () => {
    return useMutation({
      mutationFn: (data: ProfileUpdateFormValues) => profileApi.updateMe(data),
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [PROFILE_QUERY_KEY],
        });
      },
      onError: showErrorToast,
    });
  };

  // PATCH /api/profiles/change-password
  const useProfileChangePassword = () => {
    return useMutation({
      mutationFn: (data: ProfileChangePasswordFormValues) =>
        profileApi.changePassword(data),
      onError: showErrorToast,
    });
  };

  return {
    useProfileMe,
    useProfileUpdateMe,
    useProfileChangePassword,
  };
};
