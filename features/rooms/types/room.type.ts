import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// partner only

// POST /api/hotels/{id}/rooms
// req
export const RoomPartnerCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  max_adults: z.number().min(1),
  max_children: z.number().min(0),
  bed_type: z.string().min(1),
  room_size: z.number().min(1),
  total_rooms: z.number().min(1),
  base_price: z.number().min(1000),
  currency: z.string().min(1),
});

export type RoomPartnerCreateFormValues = z.infer<
  typeof RoomPartnerCreateSchema
>;

// res
export interface RoomPartnerItem {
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
  room_size: number;
  total_rooms: number;
  base_price: number;
  currency: string;
  is_active: boolean;
  images?: RoomPartnerImage[];
}

export type RoomPartnerCreateResponse = DataResponse<RoomPartnerItem>;

// GET /api/hotels/{id}/rooms
interface RoomPartnerImage {
  id: string;
  image_url: string;
  display_order: number;
}

// res
export type RoomPartnerListResponse = TableResponse<RoomPartnerItem>;

// GET /api/hotels/{id}/rooms
// req
export class RoomPartnerQuery extends QueryRequest {}

// GET /api/hotels/{id}/rooms/{roomId}
export type RoomPartnerDetailResponse = DataResponse<RoomPartnerItem>;

// PATCH /api/hotels/{id}/rooms/{roomId}
export const RoomPartnerUpdateSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  max_adults: z.number().min(1),
  max_children: z.number().min(0),
  bed_type: z.string().min(1),
  room_size: z.number().min(1),
  total_rooms: z.number().min(1),
  base_price: z.number().min(1000),
  currency: z.string().min(1),
});

export type RoomPartnerUpdateFormValues = z.infer<
  typeof RoomPartnerUpdateSchema
>;

// res
export type RoomPartnerUpdateResponse = DataResponse<RoomPartnerItem>;

// DELETE /api/hotels/{id}/rooms/{roomId}
// res
export type RoomPartnerDeleteResponse = DataResponse<string | null>;

//PATCH /api/hotels/{hotelId}/rooms/{roomId}/activate -- Activate a room type of an editable hotel
export type RoomPartnerActivateResponse = DataResponse<RoomPartnerItem>;

// PATCH /api/hotels/{hotelId}/rooms/{roomId}/deactivate -- Deactivate a room type of an editable hotel
export type RoomPartnerDeactivateResponse = DataResponse<RoomPartnerItem>;
