import { DataResponse } from "@/types/data-response.type";
import { z } from "zod";

// GET /api/public/hotels/{hotelId}/rooms/{roomId}/availability
export const RoomAvailabilitySchema = z.object({
  start_date: z.string(), // YYYY-MM-DD
  end_date: z.string(), // YYYY-MM-DD
});

export type RoomAvailabilityFormValues = z.infer<typeof RoomAvailabilitySchema>;

// res
export interface RoomAvailabilityItem {
  date: string; // 2026-12-10
  has_inventory: boolean;
  is_closed: boolean;
  available_rooms: number;
  bookable_rooms: number;
  price_per_night: string | null; // "2500000.00"
}

export interface RoomAvailabilityData {
  room_type_id: string;
  currency: string;
  start_date: string; // 2026-12-10
  end_date: string; // 2026-12-10
  items: RoomAvailabilityItem[];
}

export type RoomAvailabilityResponse = DataResponse<RoomAvailabilityData>;

// POST /api/availability/check
// req
export const AvailabilityCheckItemSchema = z.object({
  room_type_id: z.string().uuid(),
  quantity: z.number().int().min(1),
  adults: z.number().int().min(1),
  children: z.number().int().min(0),
});

export const AvailabilityCheckSchema = z.object({
  hotel_id: z.string().uuid(),
  check_in_date: z.string(), // YYYY-MM-DD
  check_out_date: z.string(), // YYYY-MM-DD (exclusive)
  items: z.array(AvailabilityCheckItemSchema).min(1),
});

export type AvailabilityCheckItemFormValues = z.infer<
  typeof AvailabilityCheckItemSchema
>;

export type AvailabilityCheckFormValues = z.infer<
  typeof AvailabilityCheckSchema
>;

// res
export interface AvailabilityCheckNightItem {
  date: string; // YYYY-MM-DD
  has_inventory: boolean;
  is_closed: boolean;
  available_rooms: number;
  price_per_night: string | null;
  is_bookable: boolean;
}

export interface AvailabilityCheckRoomItem {
  room_type_id: string;
  room_name: string;
  quantity: number;
  is_available: boolean;
  available_rooms: number;
  nights: AvailabilityCheckNightItem[];
}

export interface AvailabilityCheckData {
  hotel_id: string;
  check_in_date: string;
  check_out_date: string;
  nights: number;
  currency: string;
  is_available: boolean;
  items: AvailabilityCheckRoomItem[];
}

export type AvailabilityCheckResponse = DataResponse<AvailabilityCheckData>;
