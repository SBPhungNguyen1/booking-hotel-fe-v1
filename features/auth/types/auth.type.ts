import { DataResponse } from "@/types/data-response.type";
import { z } from "zod";

// POST /api/auth/login
// req
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(3),
});

export type loginFormValues = z.infer<typeof loginSchema>;

// res
interface LoginRoleData {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name: string;
  description: string;
}

interface LoginResponseData {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    email: string;
    full_name: string;
    phone: string;
    avatar_url: string | null;
    is_email_verified: boolean;
    is_active: boolean;
    roles: LoginRoleData[];
  };
}

export type LoginResponse = DataResponse<LoginResponseData>;

// POST /api/auth/register
// req
export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(3),
  confirm_password: z.string().min(3),
  full_name: z.string().min(1),
  phone: z.string().min(10).max(10),
  role: "CUSTOMER",
});

export type RegisterFormValues = z.infer<typeof RegisterSchema>;

// res
interface RegisterData {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  email: string;
  full_name: string;
  phone: string;
  avatar_url: string | null;
  is_email_verified: boolean;
  is_active: boolean;
  roles: LoginRoleData[];
}

export type RegisterResponse = DataResponse<RegisterData>;

// POST /api/auth/logout
// req
export interface LogoutRequest {
  refresh_token: string;
}

// res
export type LogoutResponse = DataResponse<string>;
