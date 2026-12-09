import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// GET /api/roles
// req
export class RoleQuery extends QueryRequest {
  name?: string;
  description?: string;
}

// res
export interface RoleItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name: string;
  description: string;
}

export type RoleListResponse = TableResponse<RoleItem>;

// GET /api/roles/{id}
export type RoleDetailResponse = DataResponse<RoleItem>;

// PATCH /api/roles/{id}
// req
export const RoleUpdateSchema = z.object({
  description: z.string().min(1),
});

export type RoleUpdateFormValues = z.infer<typeof RoleUpdateSchema>;

// res
export type RoleUpdateResponse = DataResponse<RoleItem>;
