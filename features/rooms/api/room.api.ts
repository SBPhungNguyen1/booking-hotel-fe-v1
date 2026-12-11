import axiosClient from "@/api/axios-client";

import type {
  RoomPartnerCreateFormValues,
  RoomPartnerCreateResponse,
  RoomPartnerDeleteResponse,
  RoomPartnerDetailResponse,
  RoomPartnerListResponse,
  RoomPartnerQuery,
  RoomPartnerUpdateFormValues,
  RoomPartnerUpdateResponse,
  RoomPartnerActivateResponse,
  RoomPartnerDeactivateResponse,
} from "../types/room.type";

const roomApi = {
  // POST /api/hotels/:hotelId/rooms
  create: async (
    hotelId: string,
    data: RoomPartnerCreateFormValues
  ): Promise<RoomPartnerCreateResponse> => {
    const response = await axiosClient.post<RoomPartnerCreateResponse>(
      `/api/hotels/${hotelId}/rooms`,
      data
    );

    return response.data;
  },

  // GET /api/hotels/:hotelId/rooms
  getAll: async (
    hotelId: string,
    params: RoomPartnerQuery
  ): Promise<RoomPartnerListResponse> => {
    const response = await axiosClient.get<RoomPartnerListResponse>(
      `/api/hotels/${hotelId}/rooms`,
      {
        params,
      }
    );

    return response.data;
  },

  // GET /api/hotels/:hotelId/rooms/:roomId
  getById: async (
    hotelId: string,
    roomId: string
  ): Promise<RoomPartnerDetailResponse> => {
    const response = await axiosClient.get<RoomPartnerDetailResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}`
    );

    return response.data;
  },

  // PATCH /api/hotels/:hotelId/rooms/:roomId
  update: async (
    hotelId: string,
    roomId: string,
    data: RoomPartnerUpdateFormValues
  ): Promise<RoomPartnerUpdateResponse> => {
    const response = await axiosClient.patch<RoomPartnerUpdateResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}`,
      data
    );

    return response.data;
  },

  // DELETE /api/hotels/:hotelId/rooms/:roomId
  delete: async (
    hotelId: string,
    roomId: string
  ): Promise<RoomPartnerDeleteResponse> => {
    const response = await axiosClient.delete<RoomPartnerDeleteResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}`
    );

    return response.data;
  },

  // PATCH /api/hotels/:hotelId/rooms/:roomId/activate
  activate: async (
    hotelId: string,
    roomId: string
  ): Promise<RoomPartnerActivateResponse> => {
    const response = await axiosClient.patch<RoomPartnerActivateResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/activate`
    );

    return response.data;
  },

  // PATCH /api/hotels/:hotelId/rooms/:roomId/deactivate
  deactivate: async (
    hotelId: string,
    roomId: string
  ): Promise<RoomPartnerDeactivateResponse> => {
    const response = await axiosClient.patch<RoomPartnerDeactivateResponse>(
      `/api/hotels/${hotelId}/rooms/${roomId}/deactivate`
    );

    return response.data;
  },
};

export default roomApi;
