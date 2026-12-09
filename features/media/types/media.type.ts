export type MediaPurpose = "AVATAR" | "HOTEL_IMAGE" | "ROOM_IMAGE";

export interface UploadImageRequest {
  file: File;
  purpose: MediaPurpose;
}
