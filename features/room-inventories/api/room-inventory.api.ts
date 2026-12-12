import axiosClient from "@/api/axios-client";

import type {
  RoomInventoryQuery,
  RoomInventoryResponse,
  RoomInventoryCreateFormValues,
  RoomInventoryCreateResponse,
  RoomInventoryCreateBulkFormValues,
  RoomInventoryCreateBulkResponse,
  RoomInventoryDateResponse,
  RoomInventoryDetailResponse,
  RoomInventoryUpdateFormValues,
  RoomInventoryUpdateResponse,
  RoomInventoryDeleteResponse,
} from "../types/room-inventory.type";

const getBaseUrl = (hotelId: string, roomId: string) =>
  `/api/hotels/${hotelId}/rooms/${roomId}/inventories`;

const roomInventoryApi = {
  // POST /api/hotels/:hotelId/rooms/:roomId/inventories
  create: async (
    hotelId: string,
    roomId: string,
    data: RoomInventoryCreateFormValues
  ): Promise<RoomInventoryCreateResponse> => {
    const response = await axiosClient.post<RoomInventoryCreateResponse>(
      getBaseUrl(hotelId, roomId),
      data
    );

    return response.data;
  },

  // GET /api/hotels/:hotelId/rooms/:roomId/inventories
  getAll: async (
    hotelId: string,
    roomId: string,
    params?: RoomInventoryQuery
  ): Promise<RoomInventoryResponse> => {
    const response = await axiosClient.get<RoomInventoryResponse>(
      getBaseUrl(hotelId, roomId),
      { params }
    );

    return response.data;
  },

  // POST /api/hotels/:hotelId/rooms/:roomId/inventories/bulk
  createBulk: async (
    hotelId: string,
    roomId: string,
    data: RoomInventoryCreateBulkFormValues
  ): Promise<RoomInventoryCreateBulkResponse> => {
    const response = await axiosClient.post<RoomInventoryCreateBulkResponse>(
      `${getBaseUrl(hotelId, roomId)}/bulk`,
      data
    );

    return response.data;
  },

  // GET /api/hotels/:hotelId/rooms/:roomId/inventories/date/:date
  getByDate: async (
    hotelId: string,
    roomId: string,
    date: string
  ): Promise<RoomInventoryDateResponse> => {
    const response = await axiosClient.get<RoomInventoryDateResponse>(
      `${getBaseUrl(hotelId, roomId)}/date/${date}`
    );

    return response.data;
  },

  // GET /api/hotels/:hotelId/rooms/:roomId/inventories/:inventoryId
  getById: async (
    hotelId: string,
    roomId: string,
    inventoryId: string
  ): Promise<RoomInventoryDetailResponse> => {
    const response = await axiosClient.get<RoomInventoryDetailResponse>(
      `${getBaseUrl(hotelId, roomId)}/${inventoryId}`
    );

    return response.data;
  },

  // PATCH /api/hotels/:hotelId/rooms/:roomId/inventories/:inventoryId
  update: async (
    hotelId: string,
    roomId: string,
    inventoryId: string,
    data: RoomInventoryUpdateFormValues
  ): Promise<RoomInventoryUpdateResponse> => {
    const response = await axiosClient.patch<RoomInventoryUpdateResponse>(
      `${getBaseUrl(hotelId, roomId)}/${inventoryId}`,
      data
    );

    return response.data;
  },

  // DELETE /api/hotels/:hotelId/rooms/:roomId/inventories/:inventoryId
  delete: async (
    hotelId: string,
    roomId: string,
    inventoryId: string
  ): Promise<RoomInventoryDeleteResponse> => {
    const response = await axiosClient.delete<RoomInventoryDeleteResponse>(
      `${getBaseUrl(hotelId, roomId)}/${inventoryId}`
    );

    return response.data;
  },
};

export default roomInventoryApi;
