import axiosClient from "@/api/axios-client";

import type {
  PartnerAdminFormValues,
  PartnerAdminResponse,
  PartnerCreateFormValues,
  PartnerCreateResponse,
  PartnerDeleteResponse,
  PartnerDetailResponse,
  PartnerListResponse,
  PartnerQuery,
  PartnerUpdateFormValues,
  PartnerUpdateResponse,
} from "../types/partner.type";

const partnerApi = {
  // GET /api/partners
  getAll: async (params: PartnerQuery): Promise<PartnerListResponse> => {
    const response = await axiosClient.get<PartnerListResponse>(
      "/api/partners",
      {
        params,
      }
    );

    return response.data;
  },

  // GET /api/partners/:id
  getById: async (id: string): Promise<PartnerDetailResponse> => {
    const response = await axiosClient.get<PartnerDetailResponse>(
      `/api/partners/${id}`
    );

    return response.data;
  },

  // POST /api/partners
  create: async (
    data: PartnerCreateFormValues
  ): Promise<PartnerCreateResponse> => {
    const response = await axiosClient.post<PartnerCreateResponse>(
      "/api/partners",
      data
    );

    return response.data;
  },

  // POST /api/partners/admin
  createByAdmin: async (
    data: PartnerAdminFormValues
  ): Promise<PartnerAdminResponse> => {
    const response = await axiosClient.post<PartnerAdminResponse>(
      "/api/partners/admin",
      data
    );

    return response.data;
  },

  // PATCH /api/partners/:id
  update: async (
    id: string,
    data: PartnerUpdateFormValues
  ): Promise<PartnerUpdateResponse> => {
    const response = await axiosClient.patch<PartnerUpdateResponse>(
      `/api/partners/${id}`,
      data
    );

    return response.data;
  },

  // DELETE /api/partners/:id
  delete: async (id: string): Promise<PartnerDeleteResponse> => {
    const response = await axiosClient.delete<PartnerDeleteResponse>(
      `/api/partners/${id}`
    );

    return response.data;
  },
};

export default partnerApi;
