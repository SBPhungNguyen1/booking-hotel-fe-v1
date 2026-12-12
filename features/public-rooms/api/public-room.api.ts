import axiosClient from "@/api/axios-client";
import type {
  PublicRoomQuery,
  PublicRoomListResponse,
  PublicRoomDetailResponse,
} from "../types/public-room.type";

const publicRoomApi = {
  // GET /api/public/hotels/{hotelId}/rooms
  getAll: async (
    hotelId: string,
    params: PublicRoomQuery
  ): Promise<PublicRoomListResponse> => {
    const response = await axiosClient.get<PublicRoomListResponse>(
      `/api/public/hotels/${encodeURIComponent(hotelId)}/rooms`,
      { params, skipAuth: true }
    );

    return response.data;
  },

  // GET /api/public/hotels/{hotelId}/rooms/{roomId}
  getById: async (
    hotelId: string,
    roomId: string
  ): Promise<PublicRoomDetailResponse> => {
    const response = await axiosClient.get<PublicRoomDetailResponse>(
      `/api/public/hotels/${encodeURIComponent(
        hotelId
      )}/rooms/${encodeURIComponent(roomId)}`,
      { skipAuth: true }
    );

    return response.data;
  },
};

export default publicRoomApi;
