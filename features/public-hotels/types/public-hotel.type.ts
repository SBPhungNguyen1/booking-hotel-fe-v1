import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";

// this is for all - even the PUBLIC (not auth)

// GET /api/hotels
// req
export class HotelPublicQuery extends QueryRequest {
  keyword?: string;
  city?: string;
  district?: string;
  hotel_type?: string;
  star_rating?: string;
  amenity_ids?: string[];
  include!: "images";
}

// res
export interface HotelPublicImageItem {
  id: string;
  image_url: string;
  is_thumbnail: boolean;
  display_order: number;
}

export interface HotelPublicItem {
  id: string;
  created_at: string;
  updated_at: string;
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
  average_rating: number;
  total_reviews: number;
  images: HotelPublicImageItem[];
}

export type HotelPublicResponse = TableResponse<HotelPublicItem>;

// GET /api/hotels/search
// req
export class HotelPublicSearchQuery extends QueryRequest {
  keyword?: string;
  city?: string;
  district?: string;
  hotel_type?: string;
  star_rating?: string;
  amenity_ids?: string[];
  include!: "images";
  check_in_date?: string; //2026-12-10
  check_out_date?: string; //2026-12-13
  adults?: number;
  children?: number;
  rooms?: number;
  min_price?: number;
  max_price?: number;
}

// res
export type HotelPublicSearchResponse = TableResponse<HotelPublicItem>;

// GET /api/hotels/{slug}
export interface HotelPublicDetail {
  include: "images";
}

// res
export interface HotelPublicCategoryItem {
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

export interface HotelPublicAmenityItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  category_id: string;
  category: HotelPublicCategoryItem;
  name_en: string;
  name_vi: string;
  slug: string;
  icon: string;
}

export interface HotelPublicDetailData {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  slug: string;
  description: string;
  hotel_type: string;
  star_rating: string | number | null;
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
  average_rating: number;
  total_reviews: number;
  amenities: HotelPublicAmenityItem[];
  images: HotelPublicImageItem[];
}

export type HotelPublicDetailResponse = DataResponse<HotelPublicDetailData>;

// GET /api/hotels/{slug}/amenities
// res
export type HotelPublicAmenityResponse = DataResponse<HotelPublicAmenityItem[]>;
