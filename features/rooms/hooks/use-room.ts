import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  RoomPartnerCreateFormValues,
  RoomPartnerQuery,
  RoomPartnerUpdateFormValues,
} from "../types/room.type";

import roomApi from "../api/room.api";
import { showErrorToast } from "@/utils/show-error-toast";

const ROOM_QUERY_KEY = "rooms";

const useRoom = () => {
  const queryClient = useQueryClient();

  // GET /api/hotels/:hotelId/rooms
  const useRoomList = (hotelId: string, params: RoomPartnerQuery) => {
    return useQuery({
      queryKey: [ROOM_QUERY_KEY, hotelId, params],
      queryFn: () => roomApi.getAll(hotelId, params),
      enabled: !!hotelId,
    });
  };

  // GET /api/hotels/:hotelId/rooms/:roomId
  const useRoomDetail = (hotelId: string, roomId: string) => {
    return useQuery({
      queryKey: [ROOM_QUERY_KEY, hotelId, roomId],
      queryFn: () => roomApi.getById(hotelId, roomId),
      enabled: !!hotelId && !!roomId,
    });
  };

  // POST /api/hotels/:hotelId/rooms
  const useRoomCreate = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        data,
      }: {
        hotelId: string;
        data: RoomPartnerCreateFormValues;
      }) => roomApi.create(hotelId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId],
        });
      },
    });
  };

  // PATCH /api/hotels/:hotelId/rooms/:roomId
  const useRoomUpdate = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        data,
      }: {
        hotelId: string;
        roomId: string;
        data: RoomPartnerUpdateFormValues;
      }) => roomApi.update(hotelId, roomId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId],
        });

        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId, variables.roomId],
        });
      },
    });
  };

  // DELETE /api/hotels/:hotelId/rooms/:roomId
  const useRoomDelete = () => {
    return useMutation({
      mutationFn: ({ hotelId, roomId }: { hotelId: string; roomId: string }) =>
        roomApi.delete(hotelId, roomId),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId],
        });

        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId, variables.roomId],
        });
      },
    });
  };

  // PATCH /api/hotels/:hotelId/rooms/:roomId/activate
  const useRoomActivate = () => {
    return useMutation({
      mutationFn: ({ hotelId, roomId }: { hotelId: string; roomId: string }) =>
        roomApi.activate(hotelId, roomId),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId],
        });

        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId, variables.roomId],
        });
      },

      onError: showErrorToast,
    });
  };

  // PATCH /api/hotels/:hotelId/rooms/:roomId/deactivate
  const useRoomDeactivate = () => {
    return useMutation({
      mutationFn: ({ hotelId, roomId }: { hotelId: string; roomId: string }) =>
        roomApi.deactivate(hotelId, roomId),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId],
        });

        queryClient.invalidateQueries({
          queryKey: [ROOM_QUERY_KEY, variables.hotelId, variables.roomId],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    useRoomList,
    useRoomDetail,
    useRoomCreate,
    useRoomUpdate,
    useRoomDelete,
    useRoomActivate,
    useRoomDeactivate,
  };
};

export default useRoom;
