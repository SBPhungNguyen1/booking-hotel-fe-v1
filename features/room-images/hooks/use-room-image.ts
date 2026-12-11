import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  RoomImagePartnerCreateFormValues,
  RoomImagePartnerReorderFormValues,
  RoomImagePartnerUpdateFormValues,
} from "../types/room-image.type";

import roomImageApi from "../api/room-image.api";
import { showErrorToast } from "@/utils/show-error-toast";

const ROOM_IMAGE_QUERY_KEY = "room-images";

const useRoomImage = () => {
  const queryClient = useQueryClient();

  // GET /api/hotels/:hotelId/rooms/:roomId/images
  const useRoomImageList = (hotelId: string, roomId: string) => {
    return useQuery({
      queryKey: [ROOM_IMAGE_QUERY_KEY, hotelId, roomId],
      queryFn: () => roomImageApi.getAll(hotelId, roomId),
      enabled: !!hotelId && !!roomId,
    });
  };

  // GET /api/hotels/:hotelId/rooms/:roomId/images/:imageId
  const useRoomImageDetail = (
    hotelId: string,
    roomId: string,
    imageId: string
  ) => {
    return useQuery({
      queryKey: [ROOM_IMAGE_QUERY_KEY, hotelId, roomId, imageId],
      queryFn: () => roomImageApi.getById(hotelId, roomId, imageId),
      enabled: !!hotelId && !!roomId && !!imageId,
    });
  };

  // POST /api/hotels/:hotelId/rooms/:roomId/images
  const useRoomImageCreate = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        data,
      }: {
        hotelId: string;
        roomId: string;
        data: RoomImagePartnerCreateFormValues;
      }) => roomImageApi.create(hotelId, roomId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_IMAGE_QUERY_KEY, variables.hotelId, variables.roomId],
        });
      },
    });
  };

  // PATCH /api/hotels/:hotelId/rooms/:roomId/images/reorder
  const useRoomImageReorder = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        data,
      }: {
        hotelId: string;
        roomId: string;
        data: RoomImagePartnerReorderFormValues;
      }) => roomImageApi.reorder(hotelId, roomId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_IMAGE_QUERY_KEY, variables.hotelId, variables.roomId],
        });
      },
    });
  };

  // PATCH /api/hotels/:hotelId/rooms/:roomId/images/:imageId
  const useRoomImageUpdate = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        imageId,
        data,
      }: {
        hotelId: string;
        roomId: string;
        imageId: string;
        data: RoomImagePartnerUpdateFormValues;
      }) => roomImageApi.update(hotelId, roomId, imageId, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_IMAGE_QUERY_KEY, variables.hotelId, variables.roomId],
        });

        queryClient.invalidateQueries({
          queryKey: [
            ROOM_IMAGE_QUERY_KEY,
            variables.hotelId,
            variables.roomId,
            variables.imageId,
          ],
        });
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/hotels/:hotelId/rooms/:roomId/images/:imageId
  const useRoomImageDelete = () => {
    return useMutation({
      mutationFn: ({
        hotelId,
        roomId,
        imageId,
      }: {
        hotelId: string;
        roomId: string;
        imageId: string;
      }) => roomImageApi.delete(hotelId, roomId, imageId),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [ROOM_IMAGE_QUERY_KEY, variables.hotelId, variables.roomId],
        });

        queryClient.invalidateQueries({
          queryKey: [
            ROOM_IMAGE_QUERY_KEY,
            variables.hotelId,
            variables.roomId,
            variables.imageId,
          ],
        });
      },
    });
  };

  return {
    useRoomImageList,
    useRoomImageDetail,
    useRoomImageCreate,
    useRoomImageReorder,
    useRoomImageUpdate,
    useRoomImageDelete,
  };
};

export default useRoomImage;
