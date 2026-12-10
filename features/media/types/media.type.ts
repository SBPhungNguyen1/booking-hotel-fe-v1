import { DataResponse } from "@/types/data-response.type";

export type MediaPurpose = "AVATAR" | "HOTEL_IMAGE" | "ROOM_IMAGE";

export interface UploadImageRequest {
  file: File;
  purpose: MediaPurpose;
}

export interface UploadedImage {
  url: string;
  fileId: string | null;
  filePath: string | null;
  name: string | null;
  size: number | null;
  width: number | null;
  height: number | null;
  fileType: string | null;
}

export type UploadImageResponse = DataResponse<UploadedImage>;
