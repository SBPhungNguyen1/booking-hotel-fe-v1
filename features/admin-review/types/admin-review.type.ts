import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { ReviewData } from "@/features/reviews/types/review.type";
import { DataResponse } from "@/types/data-response.type";

// GET /api/admin/reviews
export interface AdminReviewQuery extends QueryRequest {
  rating?: number;
  search?: string;
  hotel_id?: string;
  customer_id?: string;
  partner_id?: string;
}

export type AdminReviewListResponse = TableResponse<ReviewData>;

// GET /api/admin/reviews/{id}
export type AdminReviewDetailResponse = DataResponse<ReviewData>;

// DELETE /api/admin/reviews/{id}
export type AdminReviewDeleteResponse = DataResponse<string | null>;
