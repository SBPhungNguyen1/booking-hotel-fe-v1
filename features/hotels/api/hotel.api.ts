import axiosClient from "@/api/axios-client";

import type {
  HotelPartnerAddAmenityFormValues,
  HotelPartnerAddAmenityResponse,
  HotelPartnerCancelResponse,
  HotelPartnerCreateFormValues,
  HotelPartnerCreateResponse,
  HotelPartnerDeleteAmenityResponse,
  HotelPartnerDeleteResponse,
  HotelPartnerDetailResponse,
  HotelPartnerListResponse,
  HotelPartnerQuery,
  HotelPartnerSubmitResponse,
  HotelPartnerUpdateAmenityFormValues,
  HotelPartnerUpdateAmenityResponse,
  HotelPartnerUpdateFormValues,
  HotelPartnerUpdateResponse,
} from "../types/hotel.type";

// Partner-facing hotel endpoints. The backend resolves the partner from the
// authenticated token, so no partner id is ever sent from the client.
const MY_HOTELS_URI = "/api/hotels/my";
const HOTELS_URI = "/api/hotels";

const hotelApi = {
  // GET /api/hotels/my
  getAll: async (params: HotelPartnerQuery): Promise<HotelPartnerListResponse> => {
    const response = await axiosClient.get<HotelPartnerListResponse>(
      MY_HOTELS_URI,
      {
        params,
      }
    );

    return response.data;
  },

  // GET /api/hotels/my/:id
  getById: async (id: string): Promise<HotelPartnerDetailResponse> => {
    const response = await axiosClient.get<HotelPartnerDetailResponse>(
      `${MY_HOTELS_URI}/${id}`
    );

    return response.data;
  },

  // POST /api/hotels
  create: async (
    data: HotelPartnerCreateFormValues
  ): Promise<HotelPartnerCreateResponse> => {
    const response = await axiosClient.post<HotelPartnerCreateResponse>(
      HOTELS_URI,
      data
    );

    return response.data;
  },

  // PATCH /api/hotels/:id
  update: async (
    id: string,
    data: HotelPartnerUpdateFormValues
  ): Promise<HotelPartnerUpdateResponse> => {
    const response = await axiosClient.patch<HotelPartnerUpdateResponse>(
      `${HOTELS_URI}/${id}`,
      data
    );

    return response.data;
  },

  // DELETE /api/hotels/:id
  delete: async (id: string): Promise<HotelPartnerDeleteResponse> => {
    const response = await axiosClient.delete<HotelPartnerDeleteResponse>(
      `${HOTELS_URI}/${id}`
    );

    return response.data;
  },

  // POST /api/hotels/:id/submit
  submit: async (id: string): Promise<HotelPartnerSubmitResponse> => {
    const response = await axiosClient.post<HotelPartnerSubmitResponse>(
      `${HOTELS_URI}/${id}/submit`
    );

    return response.data;
  },

  // POST /api/hotels/:id/cancel-submission
  cancelSubmission: async (id: string): Promise<HotelPartnerCancelResponse> => {
    const response = await axiosClient.post<HotelPartnerCancelResponse>(
      `${HOTELS_URI}/${id}/cancel-submission`
    );

    return response.data;
  },

  // POST /api/hotels/:id/amenities
  addAmenities: async (
    id: string,
    data: HotelPartnerAddAmenityFormValues
  ): Promise<HotelPartnerAddAmenityResponse> => {
    const response = await axiosClient.post<HotelPartnerAddAmenityResponse>(
      `${HOTELS_URI}/${id}/amenities`,
      data
    );

    return response.data;
  },

  // PUT /api/hotels/:id/amenities
  updateAmenities: async (
    id: string,
    data: HotelPartnerUpdateAmenityFormValues
  ): Promise<HotelPartnerUpdateAmenityResponse> => {
    const response = await axiosClient.put<HotelPartnerUpdateAmenityResponse>(
      `${HOTELS_URI}/${id}/amenities`,
      data
    );

    return response.data;
  },

  // DELETE /api/hotels/:id/amenities/:amenityId
  deleteAmenity: async (
    id: string,
    amenityId: string
  ): Promise<HotelPartnerDeleteAmenityResponse> => {
    const response = await axiosClient.delete<HotelPartnerDeleteAmenityResponse>(
      `${HOTELS_URI}/${id}/amenities/${amenityId}`
    );

    return response.data;
  },
};

export default hotelApi;
