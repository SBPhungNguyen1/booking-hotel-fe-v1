import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  AmenityCreateFormValues,
  AmenityQuery,
  AmenityUpdateFormValues,
} from "../types/amenity.type";

import amenityApi from "../api/amenity.api";
import { showErrorToast } from "@/utils/show-error-toast";

const AMENITY_QUERY_KEY = "amenities";

const useAmenity = () => {
  const queryClient = useQueryClient();

  // GET /api/amenities
  const useAmenityList = (params: AmenityQuery) => {
    return useQuery({
      queryKey: [AMENITY_QUERY_KEY, params],
      queryFn: () => amenityApi.getAll(params),
    });
  };

  // GET /api/amenities/:id
  const useAmenityDetail = (id: string) => {
    return useQuery({
      queryKey: [AMENITY_QUERY_KEY, id],
      queryFn: () => amenityApi.getById(id),
      enabled: !!id,
    });
  };

  // POST /api/amenities
  const useAmenityCreate = () => {
    return useMutation({
      mutationFn: (data: AmenityCreateFormValues) => amenityApi.create(data),

      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [AMENITY_QUERY_KEY],
        });
      },

      onError: showErrorToast,
    });
  };

  // PATCH /api/amenities/:id
  const useAmenityUpdate = () => {
    return useMutation({
      mutationFn: ({
        id,
        data,
      }: {
        id: string;
        data: AmenityUpdateFormValues;
      }) => amenityApi.update(id, data),

      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: [AMENITY_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [AMENITY_QUERY_KEY, variables.id],
        });
      },

      onError: showErrorToast,
    });
  };

  // DELETE /api/amenities/:id
  const useAmenityDelete = () => {
    return useMutation({
      mutationFn: (id: string) => amenityApi.delete(id),

      onSuccess: (_, id) => {
        queryClient.invalidateQueries({
          queryKey: [AMENITY_QUERY_KEY],
        });

        queryClient.invalidateQueries({
          queryKey: [AMENITY_QUERY_KEY, id],
        });
      },

      onError: showErrorToast,
    });
  };

  return {
    useAmenityList,
    useAmenityDetail,
    useAmenityCreate,
    useAmenityUpdate,
    useAmenityDelete,
  };
};

export default useAmenity;
