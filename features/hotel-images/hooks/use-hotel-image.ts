import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { HotelImageApi } from "../api/hotel-image.api";
import type {
  HotelImageCreateFormValues,
  HotelImageUpdateFormValues,
} from "../types/hotel-image.type";
import { HOTEL_QUERY_KEY } from "@/features/hotels/hooks/use-hotel";
import { showErrorToast } from "@/utils/show-error-toast";

const HOTEL_IMAGE_QUERY_KEY = "hotel-images";

const invalidateHotelImageQueries = (
  queryClient: QueryClient,
  hotelId: string
) => {
  // The images list is the canonical gallery on any screen that uses it.
  void queryClient.invalidateQueries({
    queryKey: [HOTEL_IMAGE_QUERY_KEY, hotelId],
  });

  // The partner detail query includes images (`include=images`) and must stay
  // in sync after every image mutation.
  void queryClient.invalidateQueries({
    queryKey: [HOTEL_QUERY_KEY, hotelId],
  });
};

export const useHotelImages = (hotelId: string) => {
  return useQuery({
    queryKey: [HOTEL_IMAGE_QUERY_KEY, hotelId],
    queryFn: () => HotelImageApi.getByHotelId(hotelId),
    enabled: !!hotelId,
  });
};

export const useCreateHotelImage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      hotelId,
      data,
    }: {
      hotelId: string;
      data: HotelImageCreateFormValues;
    }) => HotelImageApi.create(hotelId, data),
    onSuccess: (_, variables) => {
      invalidateHotelImageQueries(queryClient, variables.hotelId);
    },
    onError: showErrorToast,
  });
};

export const useUpdateHotelImage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      hotelId,
      imageId,
      data,
    }: {
      hotelId: string;
      imageId: string;
      data: HotelImageUpdateFormValues;
    }) => HotelImageApi.update(hotelId, imageId, data),
    onSuccess: (_, variables) => {
      invalidateHotelImageQueries(queryClient, variables.hotelId);
    },
    onError: showErrorToast,
  });
};

export const useDeleteHotelImage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ hotelId, imageId }: { hotelId: string; imageId: string }) =>
      HotelImageApi.delete(hotelId, imageId),
    onSuccess: (_, variables) => {
      invalidateHotelImageQueries(queryClient, variables.hotelId);
    },
    onError: showErrorToast,
  });
};

export const useSetHotelImageThumbnail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ hotelId, imageId }: { hotelId: string; imageId: string }) =>
      HotelImageApi.setThumbnail(hotelId, imageId),
    onSuccess: (_, variables) => {
      invalidateHotelImageQueries(queryClient, variables.hotelId);
    },
    onError: showErrorToast,
  });
};
