// CUSTOMER and ADMIN only

import {
  BookingItem,
  BookingNightItem,
} from "@/features/bookings/types/booking.type";
import { DataResponse } from "@/types/data-response.type";

// GET /api/bookings/{bookingId}/items
export type BookingItemsResponse = DataResponse<BookingItem[]>;

// GET /api/bookings/{bookingId}/items/{itemId}
export type BookingItemDetailResponse = DataResponse<BookingItem>;

// GET /api/bookings/{bookingId}/items/{itemId}/nights
export type BookingItemNightsResponse = DataResponse<BookingNightItem[]>;
