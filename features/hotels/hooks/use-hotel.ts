import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  HotelPartnerAddAmenityFormValues,
  HotelPartnerCreateFormValues,
  HotelPartnerQuery,
  HotelPartnerUpdateAmenityFormValues,
  HotelPartnerUpdateFormValues,
} from "../types/hotel.type";

import hotelApi from "../api/hotel.api";
import { showErrorToast } from "@/utils/show-error-toast";

export const HOTEL_QUERY_KEY = "hotels";

export interface HotelBulkDeleteResult {
  succeededIds: string[];
  failedIds: string[];
}

const useHotel = () => {
  const queryClient = useQueryClient();

  const invalidateHotels = () =>
    queryClient.invalidateQueries({
      queryKey: [HOTEL_QUERY_KEY],
    });

  const invalidateHotel = (id: string) =>
    queryClient.invalidateQueries({
      queryKey: [HOTEL_QUERY_KEY, id],
    });

  // GET /api/hotels/my
  const useHotelPartnerList = (params: HotelPartnerQuery) => {
    return useQuery({
      queryKey: [HOTEL_QUERY_KEY, "my", params],
      queryFn: () => hotelApi.getAll(params),
    });
  };

  // GET /api/hotels/my/:id
  const useHotelPartnerDetail = (id: string) => {
    return useQuery({
      queryKey: [HOTEL_QUERY_KEY, id],
      queryFn: () => hotelApi.getById(id),
      enabled: !!id,
    });
  };

  // POST /api/hotels
  const useHotelPartnerCreate = () => {
    return useMutation({
      mutationFn: (data: HotelPartnerCreateFormValues) =>
        hotelApi.create(data),

      onSuccess: () => {
        void invalidateHotels();
      },

      onError: showErrorToast,
    });
  };

  // PATCH /api/hotels/:id
  const useHotelPartnerUpdate = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: HotelPartnerUpdateFormValues;
      }) => hotelApi.update(id, data),

      onSuccess: (_, variables) => {
        void invalidateHotels();
        void invalidateHotel(variables.id);
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/hotels/:id
  const useHotelPartnerDelete = () => {
    return useMutation({
      mutationFn: (id: string) => hotelApi.delete(id),

      onSuccess: (_, id) => {
        void invalidateHotels();
        void invalidateHotel(id);
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/hotels/:id for every selected id. The backend contract only
  // exposes single deletion, so bulk delete is a partial-failure aware fan-out.
  const useHotelPartnerDeleteMany = () => {
    return useMutation({
      mutationFn: async (ids: string[]): Promise<HotelBulkDeleteResult> => {
        const results = await Promise.allSettled(
          ids.map((id) => hotelApi.delete(id))
        );

        const succeededIds: string[] = [];
        const failedIds: string[] = [];

        results.forEach((result, index) => {
          if (result.status === "fulfilled") {
            succeededIds.push(ids[index]);
          } else {
            failedIds.push(ids[index]);
          }
        });

        return { succeededIds, failedIds };
      },

      onSuccess: () => {
        void invalidateHotels();
      },

      onError: showErrorToast,
    });
  };

  // POST /api/hotels/:id/submit
  const useHotelPartnerSubmit = () => {
    return useMutation({
      mutationFn: (id: string) => hotelApi.submit(id),

      onSuccess: (_, id) => {
        void invalidateHotels();
        void invalidateHotel(id);
      },

      onError: showErrorToast,
    });
  };

  // POST /api/hotels/:id/cancel-submission
  const useHotelPartnerCancelSubmission = () => {
    return useMutation({
      mutationFn: (id: string) => hotelApi.cancelSubmission(id),

      onSuccess: (_, id) => {
        void invalidateHotels();
        void invalidateHotel(id);
      },

      onError: showErrorToast,
    });
  };

  // POST /api/hotels/:id/amenities
  const useHotelPartnerAddAmenities = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: HotelPartnerAddAmenityFormValues;
      }) => hotelApi.addAmenities(id, data),

      onSuccess: (_, variables) => {
        void invalidateHotels();
        void invalidateHotel(variables.id);
      },

      onError: showErrorToast,
    });
  };

  // PUT /api/hotels/:id/amenities
  const useHotelPartnerUpdateAmenities = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: HotelPartnerUpdateAmenityFormValues;
      }) => hotelApi.updateAmenities(id, data),

      onSuccess: (_, variables) => {
        void invalidateHotels();
        void invalidateHotel(variables.id);
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/hotels/:id/amenities/:amenityId
  const useHotelPartnerDeleteAmenity = () => {
    return useMutation({
      mutationFn: ({
        id,
        amenityId,
      }: {
        id: string;
        amenityId: string;
      }) => hotelApi.deleteAmenity(id, amenityId),

      onSuccess: (_, variables) => {
        void invalidateHotel(variables.id);
      },

      onError: showErrorToast,
    });
  };

  return {
    useHotelPartnerList,
    useHotelPartnerDetail,
    useHotelPartnerCreate,
    useHotelPartnerUpdate,
    useHotelPartnerDelete,
    useHotelPartnerDeleteMany,
    useHotelPartnerSubmit,
    useHotelPartnerCancelSubmission,
    useHotelPartnerAddAmenities,
    useHotelPartnerUpdateAmenities,
    useHotelPartnerDeleteAmenity,
  };
};

export default useHotel;
