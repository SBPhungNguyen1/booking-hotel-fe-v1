import axiosClient from "@/api/axios-client";

import type {
  CancellationPolicyActiveResponse,
  CancellationPolicyCreateFormValues,
  CancellationPolicyCreateResponse,
  CancellationPolicyListResponse,
  CancellationPolicyDetailResponse,
  CancellationPolicyDeleteResponse,
  CancellationPolicyActivateResponse,
  CancellationPolicyRulesResponse,
  CancellationPolicyRuleCreateFormValues,
  CancellationRuleCreateResponse,
  CancellationRuleDetailResponse,
  CancellationRuleUpdateResponse,
  CancellationRuleDeleteResponse,
} from "../types/cancellation.type";

const cancellationApi = {
  // GET /api/cancellation-policies/active
  getActive: async (): Promise<CancellationPolicyActiveResponse> => {
    const response = await axiosClient.get<CancellationPolicyActiveResponse>(
      "/api/cancellation-policies/active"
    );

    return response.data;
  },

  // POST /api/cancellation-policies
  create: async (
    data: CancellationPolicyCreateFormValues
  ): Promise<CancellationPolicyCreateResponse> => {
    const response = await axiosClient.post<CancellationPolicyCreateResponse>(
      "/api/cancellation-policies",
      data
    );

    return response.data;
  },

  // GET /api/cancellation-policies
  getAll: async (): Promise<CancellationPolicyListResponse> => {
    const response = await axiosClient.get<CancellationPolicyListResponse>(
      "/api/cancellation-policies"
    );

    return response.data;
  },

  // GET /api/cancellation-policies/:id
  getById: async (id: string): Promise<CancellationPolicyDetailResponse> => {
    const response = await axiosClient.get<CancellationPolicyDetailResponse>(
      `/api/cancellation-policies/${id}`
    );

    return response.data;
  },

  // PATCH /api/cancellation-policies/:id
  update: async (
    id: string,
    data: CancellationPolicyCreateFormValues
  ): Promise<CancellationPolicyCreateResponse> => {
    const response = await axiosClient.patch<CancellationPolicyCreateResponse>(
      `/api/cancellation-policies/${id}`,
      data
    );

    return response.data;
  },

  // DELETE /api/cancellation-policies/:id
  delete: async (id: string): Promise<CancellationPolicyDeleteResponse> => {
    const response = await axiosClient.delete<CancellationPolicyDeleteResponse>(
      `/api/cancellation-policies/${id}`
    );

    return response.data;
  },

  // POST /api/cancellation-policies/:id/activate
  activate: async (id: string): Promise<CancellationPolicyActivateResponse> => {
    const response = await axiosClient.post<CancellationPolicyActivateResponse>(
      `/api/cancellation-policies/${id}/activate`
    );

    return response.data;
  },

  // GET /api/admin/cancellation-policies/:policyId/rules
  getRules: async (
    policyId: string
  ): Promise<CancellationPolicyRulesResponse> => {
    const response = await axiosClient.get<CancellationPolicyRulesResponse>(
      `/api/admin/cancellation-policies/${policyId}/rules`
    );

    return response.data;
  },

  // POST /api/admin/cancellation-policies/:policyId/rules
  createRule: async (
    policyId: string,
    data: CancellationPolicyRuleCreateFormValues
  ): Promise<CancellationRuleCreateResponse> => {
    const response = await axiosClient.post<CancellationRuleCreateResponse>(
      `/api/admin/cancellation-policies/${policyId}/rules`,
      data
    );

    return response.data;
  },

  // GET /api/admin/cancellation-policies/:policyId/rules/:id
  getRuleById: async (
    policyId: string,
    id: string
  ): Promise<CancellationRuleDetailResponse> => {
    const response = await axiosClient.get<CancellationRuleDetailResponse>(
      `/api/admin/cancellation-policies/${policyId}/rules/${id}`
    );

    return response.data;
  },

  // PATCH /api/admin/cancellation-policies/:policyId/rules/:id
  updateRule: async (
    policyId: string,
    id: string,
    data: CancellationPolicyRuleCreateFormValues
  ): Promise<CancellationRuleUpdateResponse> => {
    const response = await axiosClient.patch<CancellationRuleUpdateResponse>(
      `/api/admin/cancellation-policies/${policyId}/rules/${id}`,
      data
    );

    return response.data;
  },

  // DELETE /api/admin/cancellation-policies/:policyId/rules/:id
  deleteRule: async (
    policyId: string,
    id: string
  ): Promise<CancellationRuleDeleteResponse> => {
    const response = await axiosClient.delete<CancellationRuleDeleteResponse>(
      `/api/admin/cancellation-policies/${policyId}/rules/${id}`
    );

    return response.data;
  },
};

export default cancellationApi;
