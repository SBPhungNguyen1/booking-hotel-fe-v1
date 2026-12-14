import { DataResponse } from "@/types/data-response.type";
import type { AppRole } from "@/lib/auth/roles";
import { z } from "zod";

// POST /api/auth/login
// req
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(3),
});

export type loginFormValues = z.infer<typeof loginSchema>;

// res
export interface LoginRoleData {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name: string;
  description: string;
}

export interface LoginResponseUser {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  is_email_verified: boolean;
  is_active: boolean;
  roles: LoginRoleData[];
}

export interface LoginResponseData {
  access_token: string;
  refresh_token: string;
  user: LoginResponseUser;
}

export type LoginResponse = DataResponse<LoginResponseData>;

// ========================
// NORMALIZED FRONTEND SESSION
// ========================

/**
 * The single shape used by headers, sidebars and guards. Roles are normalized
 * once, at the session boundary, from either the login response or the JWT.
 */
export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  roles: AppRole[];
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthSession {
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  roles: AppRole[];
}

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
