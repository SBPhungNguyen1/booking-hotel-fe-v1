import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  RoomInventoryQuery,
  RoomInventoryCreateFormValues,
  RoomInventoryCreateBulkFormValues,
  RoomInventoryUpdateFormValues,
} from "../types/room-inventory.type";

import roomInventoryApi from "../api/room-inventory.api";
import { showErrorToast } from "@/utils/show-error-toast";

const ROOM_INVENTORY_QUERY_KEY = "room-inventories";

const useRoomInventory = () => {
  const queryClient = useQueryClient();

  // GET /api/hotels/:hotelId/rooms/:roomId/inventories
  const useRoomInventoryList = (
    hotelId: string,
    roomId: string,
    params?: RoomInventoryQuery
  ) => {
    return useQuery({
      queryKey: [ROOM_INVENTORY_QUERY_KEY, hotelId, roomId, params],
      queryFn: () => roomInventoryApi.getAll(hotelId, roomId, params),
      enabled: !!hotelId && !!roomId,
    });
  };

  // GET /api/hotels/:hotelId/rooms/:roomId/inventories/:inventoryId
  const useRoomInventoryDetail = (
    hotelId: string,
    roomId: string,
    inventoryId: string
  ) => {
    return useQuery({
      queryKey: [ROOM_INVENTORY_QUERY_KEY, hotelId, roomId, inventoryId],
      queryFn: () => roomInventoryApi.getById(hotelId, roomId, inventoryId),
      enabled: !!hotelId && !!roomId && !!inventoryId,
    });
  };

  // GET /api/hotels/:hotelId/rooms/:roomId/inventories/date/:date
  const useRoomInventoryByDate = (
    hotelId: string,
    roomId: string,
    date: string
  ) => {
    return useQuery({
      queryKey: [ROOM_INVENTORY_QUERY_KEY, hotelId, roomId, "date", date],
      queryFn: () => roomInventoryApi.getByDate(hotelId, roomId, date),
      enabled: !!hotelId && !!roomId && !!date,
    });
  };

  // POST /api/hotels/:hotelId/rooms/:roomId/inventories
  const useRoomInventoryCreate = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        data,
      }: {
        hotelId: string;
        roomId: string;
        data: RoomInventoryCreateFormValues;
      }) => roomInventoryApi.create(hotelId, roomId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [
            ROOM_INVENTORY_QUERY_KEY,
            variables.hotelId,
            variables.roomId,
          ],
        });
      },

      onError: showErrorToast,
    });
  };

  // POST /api/hotels/:hotelId/rooms/:roomId/inventories/bulk
  const useRoomInventoryCreateBulk = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        data,
      }: {
        hotelId: string;
        roomId: string;
        data: RoomInventoryCreateBulkFormValues;
      }) => roomInventoryApi.createBulk(hotelId, roomId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [
            ROOM_INVENTORY_QUERY_KEY,
            variables.hotelId,
            variables.roomId,
          ],
        });
      },

      onError: showErrorToast,
    });
  };

  // PATCH /api/hotels/:hotelId/rooms/:roomId/inventories/:inventoryId
  const useRoomInventoryUpdate = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        inventoryId,
        data,
      }: {
        hotelId: string;
        roomId: string;
        inventoryId: string;
        data: RoomInventoryUpdateFormValues;
      }) => roomInventoryApi.update(hotelId, roomId, inventoryId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [
            ROOM_INVENTORY_QUERY_KEY,
            variables.hotelId,
            variables.roomId,
          ],
        });
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/hotels/:hotelId/rooms/:roomId/inventories/:inventoryId
  const useRoomInventoryDelete = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        inventoryId,
      }: {
        hotelId: string;
        roomId: string;
        inventoryId: string;
      }) => roomInventoryApi.delete(hotelId, roomId, inventoryId),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [
            ROOM_INVENTORY_QUERY_KEY,
            variables.hotelId,
            variables.roomId,
          ],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    useRoomInventoryList,
    useRoomInventoryDetail,
    useRoomInventoryByDate,
    useRoomInventoryCreate,
    useRoomInventoryCreateBulk,
    useRoomInventoryUpdate,
    useRoomInventoryDelete,
  };
};

export default useRoomInventory;
