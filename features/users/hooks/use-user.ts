import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  UserQuery,
  UserCreateFormValues,
  UserUpdateFormValues,
} from "../types/user.type";

import userApi from "../api/user.api";
import { showErrorToast } from "@/utils/show-error-toast";

const USER_QUERY_KEY = "users";

const useUser = () => {
  const queryClient = useQueryClient();

  // GET /api/users
  const useUserList = (params: UserQuery) => {
    return useQuery({
      queryKey: [USER_QUERY_KEY, params],
      queryFn: () => userApi.getAll(params),
    });
  };

  // GET /api/users/:id
  const useUserDetail = (id: string) => {
    return useQuery({
      queryKey: [USER_QUERY_KEY, id],
      queryFn: () => userApi.getById(id),
      enabled: !!id,
    });
  };

  // POST /api/users
  const useUserCreate = () => {
    return useMutation({
      mutationFn: (data: UserCreateFormValues) => userApi.create(data),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [USER_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  // PATCH /api/users/:id
  const useUserUpdate = () => {
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: UserUpdateFormValues }) =>
        userApi.update(id, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [USER_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [USER_QUERY_KEY, variables.id],
        });
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/users/:id
  const useUserDelete = () => {
    return useMutation({
      mutationFn: (id: string) => userApi.delete(id),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [USER_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    useUserList,
    useUserDetail,
    useUserCreate,
    useUserUpdate,
    useUserDelete,
  };
};

export default useUser;
