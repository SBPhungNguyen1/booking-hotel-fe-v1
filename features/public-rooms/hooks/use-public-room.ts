import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { PublicRoomQuery } from "../types/public-room.type";

import publicRoomApi from "../api/public-room.api";

const PUBLIC_ROOM_QUERY_KEY = "public-rooms";

const usePublicRoom = () => {
  // GET /api/public/hotels/{hotelId}/rooms
  const usePublicRoomList = (hotelId: string, params: PublicRoomQuery) => {
    return useQuery({
      queryKey: [PUBLIC_ROOM_QUERY_KEY, hotelId, params],
      queryFn: () => publicRoomApi.getAll(hotelId, params),
      placeholderData: keepPreviousData,
      enabled: !!hotelId,
    });
  };

  // GET /api/public/hotels/{hotelId}/rooms/{roomId}
  const usePublicRoomDetail = (hotelId: string, roomId: string) => {
    return useQuery({
      queryKey: [PUBLIC_ROOM_QUERY_KEY, hotelId, roomId],
      queryFn: () => publicRoomApi.getById(hotelId, roomId),
      enabled: !!hotelId && !!roomId,
    });
  };

  return {
    usePublicRoomList,
    usePublicRoomDetail,
  };
};

export default usePublicRoom;
