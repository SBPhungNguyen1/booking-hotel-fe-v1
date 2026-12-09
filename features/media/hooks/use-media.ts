import { useMutation } from "@tanstack/react-query";

import { MediaApi } from "../api/media.api";
import type { UploadImageRequest } from "../types/media.type";
import { showErrorToast } from "@/utils/show-error-toast";

export default function useMedia() {
  const useImageUpload = () =>
    useMutation({
      mutationFn: (data: UploadImageRequest) => MediaApi.uploadImage(data),
      onError: (error) => {
        showErrorToast(error);
      },
    });

  return {
    useImageUpload,
  };
}
