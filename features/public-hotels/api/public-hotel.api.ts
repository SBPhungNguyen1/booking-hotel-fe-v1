import axiosClient from "@/api/axios-client";
import {
  HotelPublicQuery,
  HotelPublicResponse,
  HotelPublicSearchQuery,
  HotelPublicSearchResponse,
  HotelPublicDetail,
  HotelPublicDetailResponse,
  HotelPublicAmenityResponse,
} from "../types/public-hotel.type";

/**
 * The backend parses repeated keys (`amenity_ids=a&amenity_ids=b`); Axios'
 * default `amenity_ids[]=` form is ignored. Serialize arrays as repeated keys.
 */
const serializeParams = (params: Record<string, unknown>): string => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, String(item)));
    } else {
      searchParams.append(key, String(value));
    }
  });

  return searchParams.toString();
};

const hotelPublicApi = {
  // GET /api/hotels
  getAll: async (params: HotelPublicQuery): Promise<HotelPublicResponse> => {
    const response = await axiosClient.get<HotelPublicResponse>("/api/hotels", {
      params,
      paramsSerializer: serializeParams,
      skipAuth: true,
    });

    return response.data;
  },

  // GET /api/hotels/search
  search: async (
    params: HotelPublicSearchQuery
  ): Promise<HotelPublicSearchResponse> => {
    const response = await axiosClient.get<HotelPublicSearchResponse>(
      "/api/hotels/search",
      {
        params,
        paramsSerializer: serializeParams,
        skipAuth: true,
      }
    );

    return response.data;
  },

  // GET /api/hotels/:slug
  getBySlug: async (
    slug: string,
    params: HotelPublicDetail
  ): Promise<HotelPublicDetailResponse> => {
    const response = await axiosClient.get<HotelPublicDetailResponse>(
      `/api/hotels/${encodeURIComponent(slug)}`,
      {
        params,
        skipAuth: true,
      }
    );

    return response.data;
  },

  // GET /api/hotels/:slug/amenities
  getAmenities: async (slug: string): Promise<HotelPublicAmenityResponse> => {
    const response = await axiosClient.get<HotelPublicAmenityResponse>(
      `/api/hotels/${encodeURIComponent(slug)}/amenities`,
      { skipAuth: true }
    );

    return response.data;
  },
};

export default hotelPublicApi;
