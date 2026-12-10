import { AmenityItem } from "@/features/amenities/types/amenity.type";
import type { HotelImageItem } from "@/features/hotel-images/types/hotel-image.type";
import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// this is for PARTNER only

export type HotelType =
  | "HOTEL"
  | "RESORT"
  | "VILLA"
  | "APARTMENT"
  | "HOSTEL"
  | "GUESTHOUSE";

export type HotelStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";

// POST /api/hotels
export const HotelPartnerCreateSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable().optional(),
  hotel_type: z.string().min(1),
  address: z.string().min(1),
  ward: z.string().nullable().optional(),
  district: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  check_in_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  check_out_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});

export type HotelPartnerCreateFormValues = z.infer<
  typeof HotelPartnerCreateSchema
>;

// res
export interface HotelPartnerItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  partner_id: string;
  approved_by_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  hotel_type: HotelType;
  star_rating: number | null;
  address: string;
  ward: string | null;
  district: string;
  city: string;
  country: string;
  latitude: string;
  longitude: string;
  check_in_time: string;
  check_out_time: string;
  status: HotelStatus;
  rejection_reason: string | null;
  approved_at: string | null;
  amenities?: AmenityItem[];
  // Present when the detail endpoint is called with `include=images`.
  images?: HotelImageItem[];
}

export type HotelPartnerCreateResponse = DataResponse<HotelPartnerItem>;

// GET /api/hotels/my
// req
export class HotelPartnerQuery extends QueryRequest {
  keyword?: string;
  city?: string;
  district?: string;
  hotel_type?: HotelType;
  star_rating?: string;
  amenity_ids?: string[];
  status?: HotelStatus; // DRAFT - PENDING_APPROVAL - APPROVED - REJECTED - SUSPENDED
}

// res
export type HotelPartnerListResponse = TableResponse<HotelPartnerItem>;

// GET /api/hotels/my/{id}
export type HotelPartnerDetailResponse = DataResponse<HotelPartnerItem>;

// PATCH /api/hotels/{id}
export const HotelPartnerUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  hotel_type: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  ward: z.string().nullable().optional(),
  district: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  country: z.string().min(1).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  check_in_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  check_out_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
});

export type HotelPartnerUpdateFormValues = z.infer<
  typeof HotelPartnerUpdateSchema
>;

// res
export type HotelPartnerUpdateResponse = DataResponse<HotelPartnerItem>;

// DELETE /api/hotels/{id}
export type HotelPartnerDeleteResponse = DataResponse<string | null>;

// POST /api/hotels/{id}/submit  --  submit a DRAFT/REJECTED hotel for approval
export type HotelPartnerSubmitResponse = DataResponse<HotelPartnerItem>;

// POST /api/hotels/{id}/cancel-submission  --  cancel a PENDING submission
export type HotelPartnerCancelResponse = DataResponse<HotelPartnerItem>;

// POST /api/hotels/{id}/amenities
// req
export const HotelPartnerAddAmenitySchema = z.object({
  amenity_ids: z.array(z.string().min(1)).min(1),
});

export type HotelPartnerAddAmenityFormValues = z.infer<
  typeof HotelPartnerAddAmenitySchema
>;

// res
export type HotelPartnerAddAmenityResponse = DataResponse<HotelPartnerItem>;

// PUT /api/hotels/{id}/amenities  -- replace all amenities
// req
export const HotelPartnerUpdateAmenitySchema = z.object({
  amenity_ids: z.array(z.string().min(1)).min(1),
});

export type HotelPartnerUpdateAmenityFormValues = z.infer<
  typeof HotelPartnerUpdateAmenitySchema
>;

// res
export type HotelPartnerUpdateAmenityResponse = DataResponse<HotelPartnerItem>;

// DELETE /api/hotels/{id}/amenities/{amenityId}  -- Remove one amenity
export type HotelPartnerDeleteAmenityResponse = DataResponse<string | null>;
