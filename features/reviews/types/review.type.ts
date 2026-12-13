import { z } from "zod";
import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
// CUSTOMER only

// review customer
export interface ReviewCustomer {
  id: string;
  display_name: string;
  avatar_url: string | null;
}

// review hotel
export interface ReviewHotel {
  id: string;
  name: string;
}

// review data
export interface ReviewData {
  id: string;
  rating: number;
  comment: string;
  customer: ReviewCustomer;
  partner_reply: string | null;
  replied_at: string | null;
  created_at: string;
  booking_id: string;
  customer_id: string;
  hotel_id: string;
  updated_at: string;
  hotel: ReviewHotel;
}

// GET /api/reviews/my
export class MyReviewQuery extends QueryRequest {
  rating?: number;
  search?: string;
}

export type MyReviewListResponse = TableResponse<ReviewData>;

// GET /api/reviews/{id}
export type ReviewDetailResponse = DataResponse<ReviewData>;

// POST /api/reviews
export const ReviewCreateSchema = z.object({
  booking_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
});

export type ReviewCreateFormValues = z.infer<typeof ReviewCreateSchema>;

export type ReviewCreateResponse = DataResponse<ReviewData>;

// PATCH /api/reviews/{id}
export const ReviewUpdateSchema = z
  .object({
    rating: z.number().int().min(1).max(5).optional(),
    comment: z.string().min(1).optional(),
  })
  .refine((data) => data.rating !== undefined || data.comment !== undefined, {
    message: "At least one field (rating or comment) must be provided",
  });

export type ReviewUpdateFormValues = z.infer<typeof ReviewUpdateSchema>;

export type ReviewUpdateResponse = DataResponse<ReviewData>;

// DELETE /api/reviews/{id}
export type ReviewDeleteResponse = DataResponse<string | null>;
