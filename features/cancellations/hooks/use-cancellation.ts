import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  CancellationPolicyCreateFormValues,
  CancellationPolicyRuleCreateFormValues,
} from "../types/cancellation.type";

import cancellationApi from "../api/cancellation.api";
import { showErrorToast } from "@/utils/show-error-toast";

const CANCELLATION_POLICY_QUERY_KEY = "cancellation-policies";
const CANCELLATION_POLICY_ACTIVE_QUERY_KEY = "cancellation-policy-active";
const CANCELLATION_RULE_QUERY_KEY = "cancellation-policy-rules";

const useCancellation = () => {
  const queryClient = useQueryClient();

  // Invalidate policy-related queries
  const invalidatePolicies = () => {
    queryClient.invalidateQueries({
      queryKey: [CANCELLATION_POLICY_QUERY_KEY],
    });

    queryClient.invalidateQueries({
      queryKey: [CANCELLATION_POLICY_ACTIVE_QUERY_KEY],
    });
  };

  // GET /api/cancellation-policies/active
  const useCancellationPolicyActive = () => {
    return useQuery({
      queryKey: [CANCELLATION_POLICY_ACTIVE_QUERY_KEY],
      queryFn: () => cancellationApi.getActive(),
    });
  };

  // POST /api/cancellation-policies
  const useCancellationPolicyCreate = () => {
    return useMutation({
      mutationFn: (data: CancellationPolicyCreateFormValues) =>
        cancellationApi.create(data),

      onSuccess: () => {
        invalidatePolicies();
      },

      onError: showErrorToast,
    });
  };

  // GET /api/cancellation-policies
  const useCancellationPolicyList = () => {
    return useQuery({
      queryKey: [CANCELLATION_POLICY_QUERY_KEY],
      queryFn: () => cancellationApi.getAll(),
    });
  };

  // GET /api/cancellation-policies/:id
  const useCancellationPolicyDetail = (id: string) => {
    return useQuery({
      queryKey: [CANCELLATION_POLICY_QUERY_KEY, id],
      queryFn: () => cancellationApi.getById(id),
      enabled: !!id,
    });
  };

  // PATCH /api/cancellation-policies/:id
  const useCancellationPolicyUpdate = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: CancellationPolicyCreateFormValues;
      }) => cancellationApi.update(id, data),

      onSuccess: (_, variables) => {
        invalidatePolicies();

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_POLICY_QUERY_KEY, variables.id],
        });

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_RULE_QUERY_KEY, variables.id],
        });
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/cancellation-policies/:id
  const useCancellationPolicyDelete = () => {
    return useMutation({
      mutationFn: (id: string) => cancellationApi.delete(id),

      onSuccess: (_, id) => {
        invalidatePolicies();

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_POLICY_QUERY_KEY, id],
        });

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_RULE_QUERY_KEY, id],
        });
      },

      onError: showErrorToast,
    });
  };

  // POST /api/cancellation-policies/:id/activate
  const useCancellationPolicyActivate = () => {
    return useMutation({
      mutationFn: (id: string) => cancellationApi.activate(id),

      onSuccess: (_, id) => {
        invalidatePolicies();

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_POLICY_QUERY_KEY, id],
        });
      },

      onError: showErrorToast,
    });
  };

  // GET /api/admin/cancellation-policies/:policyId/rules
  const useCancellationPolicyRules = (policyId: string) => {
    return useQuery({
      queryKey: [CANCELLATION_RULE_QUERY_KEY, policyId],
      queryFn: () => cancellationApi.getRules(policyId),
      enabled: !!policyId,
    });
  };

  // POST /api/admin/cancellation-policies/:policyId/rules
  const useCancellationRuleCreate = () => {
    return useMutation({
      mutationFn: ({
        policyId,
        data,
      }: {
        policyId: string;
        data: CancellationPolicyRuleCreateFormValues;
      }) => cancellationApi.createRule(policyId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_RULE_QUERY_KEY, variables.policyId],
        });

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_POLICY_QUERY_KEY, variables.policyId],
        });

        invalidatePolicies();
      },

      onError: showErrorToast,
    });
  };

  // GET /api/admin/cancellation-policies/:policyId/rules/:id
  const useCancellationRuleDetail = (policyId: string, id: string) => {
    return useQuery({
      queryKey: [CANCELLATION_RULE_QUERY_KEY, policyId, id],
      queryFn: () => cancellationApi.getRuleById(policyId, id),
      enabled: !!policyId && !!id,
    });
  };

  // PATCH /api/admin/cancellation-policies/:policyId/rules/:id
  const useCancellationRuleUpdate = () => {
    return useMutation({
      mutationFn: ({
        policyId,
        id,
        data,
      }: {
        policyId: string;
        id: string;
        data: CancellationPolicyRuleCreateFormValues;
      }) => cancellationApi.updateRule(policyId, id, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_RULE_QUERY_KEY, variables.policyId],
        });

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_POLICY_QUERY_KEY, variables.policyId],
        });

        invalidatePolicies();
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/admin/cancellation-policies/:policyId/rules/:id
  const useCancellationRuleDelete = () => {
    return useMutation({
      mutationFn: ({ policyId, id }: { policyId: string; id: string }) =>
        cancellationApi.deleteRule(policyId, id),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_RULE_QUERY_KEY, variables.policyId],
        });

        queryClient.invalidateQueries({
          queryKey: [CANCELLATION_POLICY_QUERY_KEY, variables.policyId],
        });

        invalidatePolicies();
      },

      onError: showErrorToast,
    });
  };

  return {
    // cancellation policies
    useCancellationPolicyActive,
    useCancellationPolicyCreate,
    useCancellationPolicyList,
    useCancellationPolicyDetail,
    useCancellationPolicyUpdate,
    useCancellationPolicyDelete,
    useCancellationPolicyActivate,

    // cancellation rules
    useCancellationPolicyRules,
    useCancellationRuleCreate,
    useCancellationRuleDetail,
    useCancellationRuleUpdate,
    useCancellationRuleDelete,
  };
};

export default useCancellation;
