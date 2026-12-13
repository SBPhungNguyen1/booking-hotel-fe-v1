import { DataResponse } from "@/types/data-response.type";
import { z } from "zod";

// GET /api/profiles/me
// res
export interface ProfileData {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  avatar_url: string | null;
  is_email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export type ProfileResponse = DataResponse<ProfileData>;

// PATCH /api/profiles/me
// req
export const ProfileUpdateSchema = z.object({
  full_name: z.string().min(1),
  phone: z.string().min(1),
  avatar_url: z.string().url().nullable(),
});

export type ProfileUpdateFormValues = z.infer<typeof ProfileUpdateSchema>;

// res
export type ProfileUpdateResponse = DataResponse<ProfileData>;

// PATCH /api/profiles/change-password
// req
export const ProfileChangePasswordSchema = z.object({
  old_password: z.string().min(3),
  new_password: z.string().min(3).max(72),
  confirm_password: z.string().min(3).max(72),
});

export type ProfileChangePasswordFormValues = z.infer<
  typeof ProfileChangePasswordSchema
>;

// res
export type ProfileChangePasswordResponse = DataResponse<ProfileData>;
