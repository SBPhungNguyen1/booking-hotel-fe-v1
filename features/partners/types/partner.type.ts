import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// POST /api/partners  ---  a normal customer who wanna be a partner - customer only
// req
export const PartnerCreateSchema = z.object({
  business_name: z.string().min(1),
  business_phone: z.string().min(10).max(10),
  business_email: z.string().email(),
  tax_code: z.string().min(1),
});

export type PartnerCreateFormValues = z.infer<typeof PartnerCreateSchema>;

// res
export type PartnerCreateResponse = DataResponse<PartnerItem>;

// POST /api/partners/admin  --  admin give partner to
// req
export const PartnerAdminSchema = z.object({
  business_name: z.string().min(1),
  business_phone: z.string().min(10).max(10),
  business_email: z.string().email(),
  tax_code: z.string().min(1),
  user_id: z.string().min(1),
});

export type PartnerAdminFormValues = z.infer<typeof PartnerAdminSchema>;

// res
export interface PartnerItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  user_id: string;
  user: {
    id: string;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    email: string;
    full_name: string;
    phone: string;
    avatar_url: string | null;
    is_email_verified: boolean;
    is_active: boolean;
  };
  business_name: string;
  business_phone: string;
  business_email: string;
  tax_code: string;
}

export type PartnerAdminResponse = DataResponse<PartnerItem>;

// GET /api/partners
// req
export class PartnerQuery extends QueryRequest {
  business_name?: string;
  business_email?: string;
  business_phone?: string;
  tax_code?: string;
}

// res
export type PartnerListResponse = TableResponse<PartnerItem>;

// GET /api/partners/{id}
export type PartnerDetailResponse = DataResponse<PartnerItem>;

// PATCH /api/partners/{id}
// req
export const PartnerUpdateSchema = z.object({
  business_name: z.string().min(1),
  business_phone: z.string().min(10).max(10),
  business_email: z.string().email(),
  tax_code: z.string().min(1),
  user_id: z.string().min(1),
});

export type PartnerUpdateFormValues = z.infer<typeof PartnerUpdateSchema>;

// res
export type PartnerUpdateResponse = DataResponse<PartnerItem>;

// DELETE /api/partners/{id}
export type PartnerDeleteResponse = DataResponse<string | null>;
