import axiosClient from "@/api/axios-client";

import type {
  RoomAvailabilityFormValues,
  RoomAvailabilityResponse,
  AvailabilityCheckFormValues,
  AvailabilityCheckResponse,
} from "../types/room-availability.type";

const roomAvailabilityApi = {
  // GET /api/public/hotels/:hotelId/rooms/:roomId/availability
  getByRoom: async (
    hotelId: string,
    roomId: string,
    params: RoomAvailabilityFormValues
  ): Promise<RoomAvailabilityResponse> => {
    const response = await axiosClient.get<RoomAvailabilityResponse>(
      `/api/public/hotels/${hotelId}/rooms/${roomId}/availability`,
      { params, skipAuth: true }
    );

    return response.data;
  },

  // POST /api/availability/check
  check: async (
    data: AvailabilityCheckFormValues
  ): Promise<AvailabilityCheckResponse> => {
    const response = await axiosClient.post<AvailabilityCheckResponse>(
      "/api/availability/check",
      data,
      { skipAuth: true }
    );

    return response.data;
  },
};

export default roomAvailabilityApi;
