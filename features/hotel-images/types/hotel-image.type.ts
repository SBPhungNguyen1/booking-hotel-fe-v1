import { DataResponse } from "@/types/data-response.type";
import { z } from "zod";

// Anonymous visitors and customers only see images of an APPROVED hotel. A partner can also list images of a hotel they own in any lifecycle status, and an administrator can list images of any hotel, including hotels under moderation. Authentication is optional: provide a bearer token to receive the elevated view.

// GET /api/hotels/{id}/images
export interface HotelImageItem {
  id: string;
  // Present on the hotel detail response (`include=images`), not on the image list.
  hotel_id?: string;
  image_url: string;
  is_thumbnail: boolean;
  display_order: number;
}

export type HotelImageListResponse = DataResponse<HotelImageItem[]>;

// POST /api/hotels/{id}/images
// req
export const HotelImageCreateSchema = z.object({
  image_url: z.string().url(),
  is_thumbnail: z.boolean().optional(),
  display_order: z.number().int().min(0).optional(),
});

export type HotelImageCreateFormValues = z.infer<
  typeof HotelImageCreateSchema
>;

// res
export type HotelImageCreateResponse = DataResponse<HotelImageItem>;

// PATCH /api/hotels/{id}/images/{imageId}
export const HotelImageUpdateSchema = z.object({
  image_url: z.string().url().optional(),
  display_order: z.number().int().min(0).optional(),
});

export type HotelImageUpdateFormValues = z.infer<
  typeof HotelImageUpdateSchema
>;

// res
export type HotelImageUpdateResponse = DataResponse<HotelImageItem>;

// DELETE /api/hotels/{id}/images/{imageId}
export type HotelImageDeleteResponse = DataResponse<string | null>;

// PATCH /api/hotels/{id}/images/{imageId}/thumbnail // set image as the thumbnail
export type HotelImageThumbnailResponse = DataResponse<HotelImageItem>;
