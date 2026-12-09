import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  PartnerAdminFormValues,
  PartnerCreateFormValues,
  PartnerQuery,
  PartnerUpdateFormValues,
} from "../types/partner.type";

import partnerApi from "../api/partner.api";
import { showErrorToast } from "@/utils/show-error-toast";

const PARTNER_QUERY_KEY = "partners";

const usePartner = () => {
  const queryClient = useQueryClient();

  // GET /api/partners
  const usePartnerList = (params: PartnerQuery) => {
    return useQuery({
      queryKey: [PARTNER_QUERY_KEY, params],
      queryFn: () => partnerApi.getAll(params),
    });
  };

  // GET /api/partners/:id
  const usePartnerDetail = (id: string) => {
    return useQuery({
      queryKey: [PARTNER_QUERY_KEY, id],
      queryFn: () => partnerApi.getById(id),
      enabled: !!id,
    });
  };

  // POST /api/partners
  const usePartnerCreate = () => {
    return useMutation({
      mutationFn: (data: PartnerCreateFormValues) => partnerApi.create(data),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [PARTNER_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  // POST /api/partners/admin
  const usePartnerAdminCreate = () => {
    return useMutation({
      mutationFn: (data: PartnerAdminFormValues) =>
        partnerApi.createByAdmin(data),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [PARTNER_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  // PATCH /api/partners/:id
  const usePartnerUpdate = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: PartnerUpdateFormValues;
      }) => partnerApi.update(id, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [PARTNER_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [PARTNER_QUERY_KEY, variables.id],
        });
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/partners/:id
  const usePartnerDelete = () => {
    return useMutation({
      mutationFn: (id: string) => partnerApi.delete(id),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [PARTNER_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    usePartnerList,
    usePartnerDetail,
    usePartnerCreate,
    usePartnerAdminCreate,
    usePartnerUpdate,
    usePartnerDelete,
  };
};

export default usePartner;
