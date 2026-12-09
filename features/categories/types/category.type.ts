import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// POST /api/categories
// req
export const CategoryCreateSchema = z.object({
  name_en: z.string().min(1),
  name_vi: z.string().min(1),
  slug: z.string().min(1),
  icon: z.string().min(1),
  display_order: z.number().min(1),
});

export type CategoryCreateFormValues = z.infer<typeof CategoryCreateSchema>;

// res
export interface CategoryItem {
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

export type CategoryCreateResponse = DataResponse<CategoryItem>;

// GET /api/categories
export class CategoryQuery extends QueryRequest {
  search?: string;
  order?: string; // ASC | DESC -- this is the display_order
}

export type CategoryListResponse = TableResponse<CategoryItem>;

// GET /api/categories/{id}
export type CategoryDetailResponse = DataResponse<CategoryItem>;

// PATCH /api/categories/{id}
// req
export const CategoryUpdateSchema = z.object({
  name_en: z.string().optional(),
  name_vi: z.string().optional(),
  slug: z.string().optional(),
  icon: z.string().optional(),
  display_order: z.number().optional(),
});

export type CategoryUpdateFormValues = z.infer<typeof CategoryUpdateSchema>;

// res
export type CategoryUpdateResponse = DataResponse<CategoryItem>;

// DELETE /api/categories/{id}
// res
export type CategoryDeleteResponse = DataResponse<string | null>;
