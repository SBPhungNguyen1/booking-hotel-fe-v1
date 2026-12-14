import { normalizeRoles } from "@/lib/auth/roles";
import type { AuthUser } from "../types/auth.type";

type UserLike = {
  id?: unknown;
  email?: unknown;
  full_name?: unknown;
  avatar_url?: unknown;
  roles?: unknown;
};

const asString = (value: unknown): string =>
  typeof value === "string" ? value : "";

const asNullableString = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value : null;

/**
 * Converts any backend user shape (login response, OAuth claims) into the
 * normalized session user. Safe for null/undefined and malformed roles.
 */
export const toAuthUser = (
  user: UserLike | null | undefined
): AuthUser | null => {
  if (!user) return null;

  const roles = normalizeRoles(user.roles);
  const email = asString(user.email);
  const fullName = asString(user.full_name).trim();

  return {
    id: asString(user.id),
    email,
    full_name: fullName || email,
    avatar_url: asNullableString(user.avatar_url),
    roles,
  };
};

export const getUserDisplayName = (user: AuthUser | null): string => {
  if (!user) return "";

  const fullName = user.full_name.trim();

  if (fullName) return fullName;
  if (user.email) return user.email.split("@")[0];

  return "";
};

export const getUserInitials = (user: AuthUser | null): string => {
  const displayName = getUserDisplayName(user);

  if (!displayName) return "?";

  const parts = displayName.split(/[\s._-]+/).filter(Boolean);

  if (parts.length === 0) return "?";

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
};
