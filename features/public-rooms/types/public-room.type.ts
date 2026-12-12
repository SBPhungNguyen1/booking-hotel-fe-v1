import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";

// GET /api/public/hotels/{hotelId}/rooms
// req
export class PublicRoomQuery extends QueryRequest {
  keyword?: string;
  is_active?: boolean;
  max_adults?: number;
  max_children?: number;
  bed_type?: string;
}

// res
export interface PublicRoomImage {
  id: string;
  image_url: string;
  display_order: number;
}

export interface PublicRoomItem {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  hotel_id: string;
  name: string;
  description: string;
  max_adults: number;
  max_children: number;
  bed_type: string;
  room_size: string;
  total_rooms: number;
  base_price: string;
  currency: string;
  is_active: boolean;
  images: PublicRoomImage[];
}

export type PublicRoomListResponse = TableResponse<PublicRoomItem>;

// GET /api/public/hotels/{hotelId}/rooms/{roomId}
export type PublicRoomDetailResponse = DataResponse<PublicRoomItem>;
