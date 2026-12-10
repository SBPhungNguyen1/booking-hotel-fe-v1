/* eslint-disable @typescript-eslint/no-explicit-any */
import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// this is for ADMIN only
// GET /api/admin/hotels
export class HotelAdminQuery extends QueryRequest {
  keyword?: string;
  city?: string;
  district?: string;
  hotel_type?: string;
  star_rating?: string;
  amenity_ids?: string[];
}

// res
interface HotelAdminPartnerItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  user_id: string;
  business_name: string;
  business_phone: string;
  business_email: string;
  tax_code: string;
}

export interface HotelAdminItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  partner_id: string;
  partner: HotelAdminPartnerItem;
  approved_by_id: string | null;
  name: string;
  slug: string;
  description: string;
  hotel_type: string;
  star_rating: number;
  address: string;
  ward: string;
  district: string;
  city: string;
  country: string;
  latitude: string;
  longitude: string;
  check_in_time: string;
  check_out_time: string;
  status: string;
  rejection_reason: string | null;
  approved_at: string | null;
}

export type HotelAdminListResponse = TableResponse<HotelAdminItem>;

// GET /api/admin/hotels/{id}
export interface HotelAdminDetailQuery {
  include: "images";
}

// res
interface HotelAdminAmenity {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  category_id: string;
  category: {
    id: string;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    name_en: string;
    name_vi: string;
    slug: string;
    icon: string;
    display_order: number;
  };
  name_en: string;
  name_vi: string;
  slug: string;
  icon: string;
}

interface HotelAdminImage {
  id: string;
  hotel_id: string;
  image_url: string;
  is_thumbnail: boolean;
  display_order: number;
}

export interface HotelAdminDetailItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  partner_id: string;
  partner: HotelAdminPartnerItem;
  approved_by_id: string | null;
  name: string;
  slug: string;
  description: string;
  hotel_type: string;
  star_rating: number | string | null;
  address: string;
  ward: string;
  district: string;
  city: string;
  country: string;
  latitude: string;
  longitude: string;
  check_in_time: string;
  check_out_time: string;
  status: string;
  rejection_reason: string | null;
  approved_at: string | null;
  amenities: HotelAdminAmenity[];
  images: HotelAdminImage[];
}

export type HotelAdminDetailResponse = DataResponse<HotelAdminDetailItem>;

// POST /api/admin/hotels/{id}/approve
export type HotelAdminApproveResponse = DataResponse<any>;

// POST /api/admin/hotels/{id}/reject
// req
export const HotelAdminRejectSchema = z.object({
  rejection_reason: z.string().min(1),
});

export type HotelAdminRejectFormValues = z.infer<typeof HotelAdminRejectSchema>;

// res
export type HotelAdminRejectResponse = DataResponse<any>;

// POST /api/admin/hotels/{id}/suspend
export type HotelAdminSuspendResponse = DataResponse<any>;

// POST /api/admin/hotels/{id}/restore
export type HotelAdminRestoreResponse = DataResponse<any>;
