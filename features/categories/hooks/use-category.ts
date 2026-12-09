import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  CategoryCreateFormValues,
  CategoryQuery,
  CategoryUpdateFormValues,
} from "../types/category.type";

import categoryApi from "../api/category.api";
import { showErrorToast } from "@/utils/show-error-toast";

const CATEGORY_QUERY_KEY = "categories";

const useCategory = () => {
  const queryClient = useQueryClient();

  // GET /api/categories
  const useCategoryList = (params: CategoryQuery) => {
    return useQuery({
      queryKey: [CATEGORY_QUERY_KEY, params],
      queryFn: () => categoryApi.getAll(params),
    });
  };

  // GET /api/categories/:id
  const useCategoryDetail = (id: string) => {
    return useQuery({
      queryKey: [CATEGORY_QUERY_KEY, id],
      queryFn: () => categoryApi.getById(id),
      enabled: !!id,
    });
  };

  // POST /api/categories
  const useCategoryCreate = () => {
    return useMutation({
      mutationFn: (data: CategoryCreateFormValues) => categoryApi.create(data),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [CATEGORY_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  // PATCH /api/categories/:id
  const useCategoryUpdate = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: CategoryUpdateFormValues;
      }) => categoryApi.update(id, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [CATEGORY_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [CATEGORY_QUERY_KEY, variables.id],
        });
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/categories/:id
  const useCategoryDelete = () => {
    return useMutation({
      mutationFn: (id: string) => categoryApi.delete(id),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [CATEGORY_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    useCategoryList,
    useCategoryDetail,
    useCategoryCreate,
    useCategoryUpdate,
    useCategoryDelete,
  };
};

export default useCategory;
