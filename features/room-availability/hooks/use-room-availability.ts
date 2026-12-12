import { useMutation, useQuery } from "@tanstack/react-query";

import type {
  RoomAvailabilityFormValues,
  AvailabilityCheckFormValues,
} from "../types/room-availability.type";

import roomAvailabilityApi from "../api/room-availability.api";
import { showErrorToast } from "@/utils/show-error-toast";

const ROOM_AVAILABILITY_QUERY_KEY = "room-availability";
const AVAILABILITY_CHECK_QUERY_KEY = "availability-check";

const useRoomAvailability = () => {
  // GET /api/public/hotels/:hotelId/rooms/:roomId/availability
  const useRoomAvailability = (
    hotelId: string,
    roomId: string,
    params: RoomAvailabilityFormValues
  ) => {
    return useQuery({
      queryKey: [ROOM_AVAILABILITY_QUERY_KEY, hotelId, roomId, params],
      queryFn: () => roomAvailabilityApi.getByRoom(hotelId, roomId, params),
      enabled: !!hotelId && !!roomId,
    });
  };

  // POST /api/availability/check
  const useAvailabilityCheck = () => {
    return useMutation({
      mutationFn: (data: AvailabilityCheckFormValues) =>
        roomAvailabilityApi.check(data),

      onError: showErrorToast,
    });
  };

  return {
    useRoomAvailability,
    useAvailabilityCheck,
  };
};

export default useRoomAvailability;
