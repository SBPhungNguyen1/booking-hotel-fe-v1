import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { RoleQuery, RoleUpdateFormValues } from "../types/role.type";

import roleApi from "../api/role.api";
import { showErrorToast } from "@/utils/show-error-toast";

const ROLE_QUERY_KEY = "roles";

const useRole = () => {
  const queryClient = useQueryClient();

  // GET /api/roles
  const useRoleList = (params?: RoleQuery) => {
    return useQuery({
      queryKey: [ROLE_QUERY_KEY, params],
      queryFn: () => roleApi.getAll(params),
    });
  };

  // GET /api/roles/:id
  const useRoleDetail = (id: string) => {
    return useQuery({
      queryKey: [ROLE_QUERY_KEY, id],
      queryFn: () => roleApi.getById(id),
      enabled: !!id,
    });
  };

  // PATCH /api/roles/:id
  const useRoleUpdate = () => {
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: RoleUpdateFormValues }) =>
        roleApi.update(id, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROLE_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [ROLE_QUERY_KEY, variables.id],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    useRoleList,
    useRoleDetail,
    useRoleUpdate,
  };
};

export default useRole;
