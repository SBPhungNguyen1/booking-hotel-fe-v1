import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// POST /api/amenities
// req
export const AmenityCreateSchema = z.object({
  category_id: z.string().min(1),
  name_en: z.string().min(1),
  name_vi: z.string().min(1),
  slug: z.string().min(1),
  icon: z.string().min(1),
});

export type AmenityCreateFormValues = z.infer<typeof AmenityCreateSchema>;

// res
interface CategoryItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name_en: string;
  name_vi: string;
  slug: string;
  icon: string;
  display_order: number;
}

export interface AmenityItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  category_id: string;
  category: CategoryItem;
  name_en: string;
  name_vi: string;
  slug: string;
  icon: string;
}

export type AmenityCreateResponse = DataResponse<AmenityItem>;

// GET /api/amenities
// req
export class AmenityQuery extends QueryRequest {
  search?: string;
  category_id?: string;
  order?: string; // -- this is the display order
}

// res
export type AmenityListResponse = TableResponse<AmenityItem>;

// GET /api/amenities/{id}
// res
export type AmenityDetailResponse = DataResponse<AmenityItem>;

// PATCH /api/amenities/{id}
// req
export const AmenityUpdateSchema = z.object({
  category_id: z.string().optional(),
  name_en: z.string().optional(),
  name_vi: z.string().optional(),
  slug: z.string().optional(),
  icon: z.string().optional(),
});

export type AmenityUpdateFormValues = z.infer<typeof AmenityUpdateSchema>;

// res
export type AmenityUpdateResponse = DataResponse<AmenityItem>;

// DELETE /api/amenities/{id}
export type AmenityDeleteResponse = DataResponse<string | null>;
