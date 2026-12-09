import axiosClient from "@/api/axios-client";

import type {
  CategoryCreateFormValues,
  CategoryCreateResponse,
  CategoryDeleteResponse,
  CategoryDetailResponse,
  CategoryListResponse,
  CategoryQuery,
  CategoryUpdateFormValues,
  CategoryUpdateResponse,
} from "../types/category.type";

const categoryApi = {
  // GET /api/categories
  getAll: async (params: CategoryQuery): Promise<CategoryListResponse> => {
    const response = await axiosClient.get<CategoryListResponse>(
      "/api/categories",
      {
        params,
      }
    );

    return response.data;
  },

  // GET /api/categories/:id
  getById: async (id: string): Promise<CategoryDetailResponse> => {
    const response = await axiosClient.get<CategoryDetailResponse>(
      `/api/categories/${id}`
    );

    return response.data;
  },

  // POST /api/categories
  create: async (
    data: CategoryCreateFormValues
  ): Promise<CategoryCreateResponse> => {
    const response = await axiosClient.post<CategoryCreateResponse>(
      "/api/categories",
      data
    );

    return response.data;
  },

  // PATCH /api/categories/:id
  update: async (
    id: string,
    data: CategoryUpdateFormValues
  ): Promise<CategoryUpdateResponse> => {
    const response = await axiosClient.patch<CategoryUpdateResponse>(
      `/api/categories/${id}`,
      data
    );

    return response.data;
  },

  // DELETE /api/categories/:id
  delete: async (id: string): Promise<CategoryDeleteResponse> => {
    const response = await axiosClient.delete<CategoryDeleteResponse>(
      `/api/categories/${id}`
    );

    return response.data;
  },
};

export default categoryApi;
