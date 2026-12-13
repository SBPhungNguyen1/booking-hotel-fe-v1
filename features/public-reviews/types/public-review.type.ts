import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";

// Public review customer
export interface PublicReviewCustomer {
  id: string;
  display_name: string;
  avatar_url: string | null;
}

// Public review data
export interface PublicReviewData {
  id: string;
  rating: number;
  comment: string;
  customer: PublicReviewCustomer;
  partner_reply: string | null;
  replied_at: string | null;
  created_at: string;
}

// GET /api/hotels/{hotelId}/reviews/summary
export interface PublicReviewSummary {
  hotel_id: string;
  average_rating: number;
  total_reviews: number;
  rating_distribution: {
    "1": number;
    "2": number;
    "3": number;
    "4": number;
    "5": number;
  };
}

export type PublicReviewSummaryResponse = DataResponse<PublicReviewSummary>;

// GET /api/hotels/{hotelId}/reviews
export class PublicReviewQuery extends QueryRequest {
  rating?: number;
  search?: string;
}

export type PublicReviewListResponse = TableResponse<PublicReviewData>;
