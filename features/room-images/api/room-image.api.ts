import axiosClient from "@/api/axios-client";

import type {
  RoomImagePartnerCreateFormValues,
  RoomImagePartnerListResponse,
  RoomImagePartnerReorderFormValues,
  RoomImagePartnerReorderResponse,
  RoomImageDetailResponse,
  RoomImagePartnerUpdateFormValues,
  RoomImagePartnerUpdateResponse,
  RoomImagePartnerDeleteResponse,
} from "../types/room-image.type";

const roomImageApi = {
  // POST /api/hotels/:hotelId/rooms/:roomId/images
  create: async (
    hotelId: string,
    roomId: string,
    data: RoomImagePartnerCreateFormValues
  ): Promise<RoomImageDetailResponse> => {
    const response = await axiosClient.post<RoomImageDetailResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/images`,
      data
    );

    return response.data;
  },

  // GET /api/hotels/:hotelId/rooms/:roomId/images
  getAll: async (
    hotelId: string,
    roomId: string
  ): Promise<RoomImagePartnerListResponse> => {
    const response = await axiosClient.get<RoomImagePartnerListResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/images`
    );

    return response.data;
  },

  // GET /api/hotels/:hotelId/rooms/:roomId/images/:imageId
  getById: async (
    hotelId: string,
    roomId: string,
    imageId: string
  ): Promise<RoomImageDetailResponse> => {
    const response = await axiosClient.get<RoomImageDetailResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/images/${imageId}`
    );

    return response.data;
  },

  // PATCH /api/hotels/:hotelId/rooms/:roomId/images/reorder
  reorder: async (
    hotelId: string,
    roomId: string,
    data: RoomImagePartnerReorderFormValues
  ): Promise<RoomImagePartnerReorderResponse> => {
    const response = await axiosClient.patch<RoomImagePartnerReorderResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/images/reorder`,
      data
    );

    return response.data;
  },

  // PATCH /api/hotels/:hotelId/rooms/:roomId/images/:imageId
  update: async (
    hotelId: string,
    roomId: string,
    imageId: string,
    data: RoomImagePartnerUpdateFormValues
  ): Promise<RoomImagePartnerUpdateResponse> => {
    const response = await axiosClient.patch<RoomImagePartnerUpdateResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/images/${imageId}`,
      data
    );

    return response.data;
  },

  // DELETE /api/hotels/:hotelId/rooms/:roomId/images/:imageId
  delete: async (
    hotelId: string,
    roomId: string,
    imageId: string
  ): Promise<RoomImagePartnerDeleteResponse> => {
    const response = await axiosClient.delete<RoomImagePartnerDeleteResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/images/${imageId}`
    );

    return response.data;
  },
};

export default roomImageApi;
