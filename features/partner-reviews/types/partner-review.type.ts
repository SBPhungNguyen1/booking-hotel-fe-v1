/* eslint-disable @typescript-eslint/no-explicit-any */
import { z } from "zod";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { ReviewData } from "@/features/reviews/types/review.type";
import { DataResponse } from "@/types/data-response.type";

// GET /api/partner/hotels/{hotelId}/reviews
export interface PartnerHotelReviewQuery extends QueryRequest {
  rating?: number;
  search?: string;
}

export type PartnerHotelReviewListResponse = TableResponse<ReviewData>;

// GET /api/partner/reviews/{id}
export type PartnerReviewDetailResponse = DataResponse<ReviewData>;

// PATCH /api/partner/reviews/{id}/reply
export const PartnerReviewReplySchema = z.object({
  partner_reply: z.string().min(1),
});

export type PartnerReviewReplyFormValues = z.infer<
  typeof PartnerReviewReplySchema
>;

// res
export type PartnerReviewReplyResponse = DataResponse<any>;
