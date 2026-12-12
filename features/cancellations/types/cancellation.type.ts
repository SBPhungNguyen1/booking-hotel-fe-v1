/* eslint-disable @typescript-eslint/no-explicit-any */
import { DataResponse } from "@/types/data-response.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

export interface CancellationPolicyRule {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  policy_id: string;
  hours_before_checkin: number;
  refund_percentage: string; // "100.00"
  display_order: number;
}

export interface CancellationPolicyItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name: string;
  description: string;
  is_active: boolean;
  rules: CancellationPolicyRule[];
}
// GLOBAL - ALL
// GET /api/cancellation-policies/active
export type CancellationPolicyActiveResponse =
  DataResponse<CancellationPolicyItem>;

// ADMIN only
// POST /api/cancellation-policies

// Request
export const CancellationPolicyRuleCreateSchema = z.object({
  hours_before_checkin: z.number().int().min(0),
  refund_percentage: z.number().min(0).max(100),
  display_order: z.number().int().min(0),
});

export const CancellationPolicyCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  is_active: z.boolean(),
  rules: z.array(CancellationPolicyRuleCreateSchema).min(1),
});

export type CancellationPolicyRuleCreateFormValues = z.infer<
  typeof CancellationPolicyRuleCreateSchema
>;

export type CancellationPolicyCreateFormValues = z.infer<
  typeof CancellationPolicyCreateSchema
>;

// Response
export type CancellationPolicyCreateResponse =
  DataResponse<CancellationPolicyItem>;

// GET /api/cancellation-policies
// not pagination

// response
export type CancellationPolicyListResponse =
  TableResponse<CancellationPolicyItem>;

// GET /api/cancellation-policies/{id}
export type CancellationPolicyDetailResponse =
  TableResponse<CancellationPolicyItem>;

// PATCH /api/cancellation-policies/{id}
// same as create

// DELETE /api/cancellation-policies/{id}
export type CancellationPolicyDeleteResponse = DataResponse<string | null>;

// POST /api/cancellation-policies/{id}/activate
export type CancellationPolicyActivateResponse = DataResponse<any>;

// GET /api/admin/cancellation-policies/{policyId}/rules
export type CancellationPolicyRulesResponse =
  DataResponse<CancellationPolicyRule>;

// POST /api/admin/cancellation-policies/{policyId}/rules
// req same as create rule above

// res
export type CancellationRuleCreateResponse = DataResponse<any>;

// GET /api/admin/cancellation-policies/{policyId}/rules/{id}
export type CancellationRuleDetailResponse =
  DataResponse<CancellationPolicyRule>;

//  PATCH /api/admin/cancellation-policies/{policyId}/rules/{id}
// req same as create rule above
export type CancellationRuleUpdateResponse = DataResponse<any>;

// DELETE /api/admin/cancellation-policies/{policyId}/rules/{id}
export type CancellationRuleDeleteResponse = DataResponse<any>;
