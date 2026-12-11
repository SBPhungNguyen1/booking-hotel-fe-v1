import { DataResponse } from "@/types/data-response.type";
import { z } from "zod";

// this is for PARTNER

// POST /api/hotels/{hotelId}/rooms/{roomId}/images
// use media to upload image first, purpose = "ROOM_IMAGE" - get url here
export const RoomImagePartnerCreateSchema = z.object({
  image_url: z.string().url(),
  display_order: z.number(),
});

export type RoomImagePartnerCreateFormValues = z.infer<
  typeof RoomImagePartnerCreateSchema
>;

// res
export interface RoomImageItem {
  id: string;
  image_url: string;
  display_order: number;
}

// GET /api/hotels/{hotelId}/rooms/{roomId}/images
export type RoomImagePartnerListResponse = DataResponse<RoomImageItem[]>;

// PATCH /api/hotels/{hotelId}/rooms/{roomId}/images/reorder -- Reorder images of an owned room type atomically
export const RoomImagePartnerReorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      display_order: z.number(),
    })
  ),
});

export type RoomImagePartnerReorderFormValues = z.infer<
  typeof RoomImagePartnerReorderSchema
>;

// res
export type RoomImagePartnerReorderResponse = DataResponse<RoomImageItem[]>;

// GET  /api/hotels/{hotelId}/rooms/{roomId}/images/{imageId}
export type RoomImageDetailResponse = DataResponse<RoomImageItem>;

// PATCH /api/hotels/{hotelId}/rooms/{roomId}/images/{imageId}  --  Update an image URL or display order
export const RoomImagePartnerUpdateSchema = z.object({
  image_url: z.string().url(),
  display_order: z.number(),
});

export type RoomImagePartnerUpdateFormValues = z.infer<
  typeof RoomImagePartnerUpdateSchema
>;

// res
export type RoomImagePartnerUpdateResponse = DataResponse<RoomImageItem>;

// DELETE /api/hotels/{hotelId}/rooms/{roomId}/images/{imageId}
export type RoomImagePartnerDeleteResponse = DataResponse<string | null>;
