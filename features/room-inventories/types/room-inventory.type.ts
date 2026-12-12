import { DataResponse } from "@/types/data-response.type";
import { z } from "zod";

// POST /api/hotels/{hotelId}/rooms/{roomId}/inventories   ---   create inventory

const DATE_PARAM_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const PRICE_PER_NIGHT_MIN_INTEGER = "10000";

/**
 * String-safe minimum check for a decimal string such as "10000" or
 * "2500000.00": compares integer-part length, then lexicographically,
 * so the value is never converted to a JavaScript number.
 */
const isDecimalStringAtLeastMinimum = (value: string): boolean => {
  const integerPart = value.split(".")[0] ?? "";
  const normalized = integerPart.replace(/^0+(?=\d)/, "");

  if (normalized.length !== PRICE_PER_NIGHT_MIN_INTEGER.length) {
    return normalized.length > PRICE_PER_NIGHT_MIN_INTEGER.length;
  }

  return normalized >= PRICE_PER_NIGHT_MIN_INTEGER;
};

export const RoomInventoryCreateSchema = z.object({
  date: z.string().regex(DATE_PARAM_PATTERN), // YYYY-MM-DD
  total_rooms: z.number().min(1),
  price_per_night: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid price format")
    .refine(
      isDecimalStringAtLeastMinimum,
      "Price per night must be at least 10000"
    ),
  is_closed: z.boolean(),
});

export type RoomInventoryCreateFormValues = z.infer<
  typeof RoomInventoryCreateSchema
>;

// res
export type RoomInventoryCreateResponse = DataResponse<RoomInventoryItem>;

//GET /api/hotels/{hotelId}/rooms/{roomId}/inventories
export interface RoomInventoryQuery {
  start_date?: string; // YYYY-MM-DD
  end_date?: string; // YYYY-MM-DD
}

// res
export interface RoomInventoryItem {
  id: string;
  room_type_id: string;
  date: string;
  total_rooms: number;
  reserved_rooms: number;
  available_rooms: number;
  bookable_rooms: number;
  price_per_night: string;
  currency: string;
  is_closed: boolean;
  created_at: string;
  updated_at: string;
}

export type RoomInventoryResponse = DataResponse<RoomInventoryItem[]>;

// POST /api/hotels/{hotelId}/rooms/{roomId}/inventories/bulk
// Creates one record per calendar date from start_date to end_date, inclusive. The range may not exceed 366 days. The operation is atomic: if any date already has active inventory, no record is written.

export const RoomInventoryCreateBulkSchema = z.object({
  start_date: z.string().regex(DATE_PARAM_PATTERN), // YYYY-MM-DD
  end_date: z.string().regex(DATE_PARAM_PATTERN), // YYYY-MM-DD
  total_rooms: z.number().min(1),
  price_per_night: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid price format")
    .refine(
      isDecimalStringAtLeastMinimum,
      "Price per night must be at least 10000"
    ),
  is_closed: z.boolean(),
});

export type RoomInventoryCreateBulkFormValues = z.infer<
  typeof RoomInventoryCreateBulkSchema
>;

// res
export interface RoomInventoryCreateBulkData {
  created_count: number;
  items: RoomInventoryItem[];
}

export type RoomInventoryCreateBulkResponse =
  DataResponse<RoomInventoryCreateBulkData>;

// GET /api/hotels/{hotelId}/rooms/{roomId}/inventories/date/{date}
// date: Calendar date in YYYY-MM-DD format

// res
export type RoomInventoryDateResponse = DataResponse<RoomInventoryItem>;

// GET /api/hotels/{hotelId}/rooms/{roomId}/inventories/{inventoryId}
export type RoomInventoryDetailResponse = DataResponse<RoomInventoryItem>;

// PATCH /api/hotels/{hotelId}/rooms/{roomId}/inventories/{inventoryId}
export const RoomInventoryUpdateSchema = z.object({
  total_rooms: z.number().min(1),
  price_per_night: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid price format")
    .refine(
      isDecimalStringAtLeastMinimum,
      "Price per night must be at least 10000"
    ),
  is_closed: z.boolean(),
});

export type RoomInventoryUpdateFormValues = z.infer<
  typeof RoomInventoryUpdateSchema
>;

// res
export type RoomInventoryUpdateResponse = DataResponse<RoomInventoryItem>;

// DELETE /api/hotels/{hotelId}/rooms/{roomId}/inventories/{inventoryId}
export type RoomInventoryDeleteResponse = DataResponse<string | null>;
