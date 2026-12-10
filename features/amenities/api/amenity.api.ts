import axiosClient from "@/api/axios-client";

import type {
  AmenityCreateFormValues,
  AmenityCreateResponse,
  AmenityDeleteResponse,
  AmenityDetailResponse,
  AmenityListResponse,
  AmenityQuery,
  AmenityUpdateFormValues,
  AmenityUpdateResponse,
} from "../types/amenity.type";

const amenityApi = {
  // GET /api/amenities
  getAll: async (params: AmenityQuery): Promise<AmenityListResponse> => {
    const response = await axiosClient.get<AmenityListResponse>(
      "/api/amenities",
      {
        params,
      }
    );

    return response.data;
  },

  // GET /api/amenities/:id
  getById: async (id: string): Promise<AmenityDetailResponse> => {
    const response = await axiosClient.get<AmenityDetailResponse>(
      `/api/amenities/${id}`
    );

    return response.data;
  },

  // POST /api/amenities
  create: async (
    data: AmenityCreateFormValues
  ): Promise<AmenityCreateResponse> => {
    const response = await axiosClient.post<AmenityCreateResponse>(
      "/api/amenities",
      data
    );

    return response.data;
  },

  // PATCH /api/amenities/:id
  update: async (
    id: string,
    data: AmenityUpdateFormValues
  ): Promise<AmenityUpdateResponse> => {
    const response = await axiosClient.patch<AmenityUpdateResponse>(
      `/api/amenities/${id}`,
      data
    );

    return response.data;
  },

  // DELETE /api/amenities/:id
  delete: async (id: string): Promise<AmenityDeleteResponse> => {
    const response = await axiosClient.delete<AmenityDeleteResponse>(
      `/api/amenities/${id}`
    );

    return response.data;
  },
};

export default amenityApi;
