import { DataResponse } from "@/types/data-response.type";
import { QueryRequest } from "@/types/query-request.type";
import { TableResponse } from "@/types/table-response.type";
import { z } from "zod";

// GET /api/users
// req
export class UserQuery extends QueryRequest {
  email?: string;
  full_name?: string;
  phone?: string;
  role?: string;
}

// res
interface UserRole {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  name: string;
  description: string;
}

export interface UserItem {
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
  roles: UserRole[];
}

export type UserListResponse = TableResponse<UserItem>;

// POST /api/users
// req
export const UserCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(3),
  full_name: z.string().min(1),
  phone: z.string().min(10).max(10),
  avatar_url: z.string().nullable().optional(),
  role_ids: z.array(z.string()),
});

export type UserCreateFormValues = z.infer<typeof UserCreateSchema>;

// res
export type UserCreateResponse = DataResponse<UserItem>;

// GET /api/users/{id}
// req
export type UserDetailResponse = DataResponse<UserItem>;

// PATCH /api/users/{id}
// req
export const UserUpdateSchema = z.object({
  email: z.string().email(),
  password: z.string().optional(),
  full_name: z.string().min(1),
  phone: z.string().min(10).max(10),
  avatar_url: z.string().nullable().optional(),
  role_ids: z.array(z.string()),
});

export type UserUpdateFormValues = z.infer<typeof UserUpdateSchema>;
// res
export type UserUpdateResponse = DataResponse<UserItem>;

// DELETE /api/users/{id}
export type UserDeleteResponse = DataResponse<null>;
