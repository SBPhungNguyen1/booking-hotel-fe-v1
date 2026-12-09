import axiosClient from "@/api/axios-client";

import type { UploadImageRequest } from "../types/media.type";

export const MediaApi = {
  uploadImage: async ({ file, purpose }: UploadImageRequest) => {
    const formData = new FormData();

    formData.append("purpose", purpose);
    formData.append("file", file);

    return axiosClient.post("/api/media/images", formData);
  },
};
