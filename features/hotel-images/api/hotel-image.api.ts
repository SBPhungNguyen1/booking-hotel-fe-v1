import axiosClient from "@/api/axios-client";

import type {
  HotelImageCreateFormValues,
  HotelImageCreateResponse,
  HotelImageDeleteResponse,
  HotelImageListResponse,
  HotelImageThumbnailResponse,
  HotelImageUpdateFormValues,
  HotelImageUpdateResponse,
} from "../types/hotel-image.type";

const HOTEL_IMAGES_URI = "/api/hotels";

export const HotelImageApi = {
  getByHotelId: async (hotelId: string): Promise<HotelImageListResponse> => {
    const response = await axiosClient.get<HotelImageListResponse>(
      `${HOTEL_IMAGES_URI}/${hotelId}/images`
    );
    return response.data;
  },

  create: async (
    hotelId: string,
    data: HotelImageCreateFormValues
  ): Promise<HotelImageCreateResponse> => {
    const response = await axiosClient.post<HotelImageCreateResponse>(
      `${HOTEL_IMAGES_URI}/${hotelId}/images`,
      data
    );
    return response.data;
  },

  update: async (
    hotelId: string,
    imageId: string,
    data: HotelImageUpdateFormValues
  ): Promise<HotelImageUpdateResponse> => {
    const response = await axiosClient.patch<HotelImageUpdateResponse>(
      `${HOTEL_IMAGES_URI}/${hotelId}/images/${imageId}`,
      data
    );
    return response.data;
  },

  delete: async (
    hotelId: string,
    imageId: string
  ): Promise<HotelImageDeleteResponse> => {
    const response = await axiosClient.delete<HotelImageDeleteResponse>(
      `${HOTEL_IMAGES_URI}/${hotelId}/images/${imageId}`
    );
    return response.data;
  },

  setThumbnail: async (
    hotelId: string,
    imageId: string
  ): Promise<HotelImageThumbnailResponse> => {
    const response = await axiosClient.patch<HotelImageThumbnailResponse>(
      `${HOTEL_IMAGES_URI}/${hotelId}/images/${imageId}/thumbnail`
    );
    return response.data;
  },
};
