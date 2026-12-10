import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type {
  HotelPublicQuery,
  HotelPublicSearchQuery,
  HotelPublicDetail,
} from "../types/public-hotel.type";

import hotelPublicApi from "../api/public-hotel.api";

const HOTEL_PUBLIC_QUERY_KEY = "public-hotels";

interface PublicHotelListOptions {
  enabled?: boolean;
}

const usePublicHotel = () => {
  // GET /api/hotels
  const usePublicHotelList = (
    params: HotelPublicQuery,
    options?: PublicHotelListOptions
  ) => {
    return useQuery({
      queryKey: [HOTEL_PUBLIC_QUERY_KEY, params],
      queryFn: () => hotelPublicApi.getAll(params),
      placeholderData: keepPreviousData,
      enabled: options?.enabled ?? true,
    });
  };

  // GET /api/hotels/search
  const usePublicHotelSearch = (
    params: HotelPublicSearchQuery,
    options?: PublicHotelListOptions
  ) => {
    return useQuery({
      queryKey: [HOTEL_PUBLIC_QUERY_KEY, "search", params],
      queryFn: () => hotelPublicApi.search(params),
      placeholderData: keepPreviousData,
      enabled: options?.enabled ?? true,
    });
  };

  // GET /api/hotels/:slug
  const usePublicHotelDetail = (slug: string, params: HotelPublicDetail) => {
    return useQuery({
      queryKey: [HOTEL_PUBLIC_QUERY_KEY, "detail", slug, params],
      queryFn: () => hotelPublicApi.getBySlug(slug, params),
      enabled: !!slug,
    });
  };

  // GET /api/hotels/:slug/amenities
  const usePublicHotelAmenities = (slug: string) => {
    return useQuery({
      queryKey: [HOTEL_PUBLIC_QUERY_KEY, slug, "amenities"],
      queryFn: () => hotelPublicApi.getAmenities(slug),
      enabled: !!slug,
    });
  };

  return {
    usePublicHotelList,
    usePublicHotelSearch,
    usePublicHotelDetail,
    usePublicHotelAmenities,
  };
};

export default usePublicHotel;
