/**
 * Central role model shared by the client and the server.
 *
 * The backend returns roles as objects (`{ id, name, description }`) from the
 * authentication endpoints, while JWT claims contain a `roles` string array.
 * Everything in the application goes through the normalizers below instead of
 * reading `user.roles[0].name`, `user.role`, or comparing a whole array.
 */

export const APP_ROLES = ["ADMIN", "PARTNER", "CUSTOMER"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export interface RoleObjectLike {
  name?: unknown;
}

export type RoleInput = string | RoleObjectLike | null | undefined;

const ROLE_SET = new Set<string>(APP_ROLES);

export const isAppRole = (value: string): value is AppRole =>
  ROLE_SET.has(value);

/**
 * Accepts a role string or a role object and returns the canonical `AppRole`.
 * Unknown/unsupported role names are ignored so a malformed backend value can
 * never become an authorization decision in the UI.
 */
export const normalizeRoleName = (input: RoleInput): AppRole | null => {
  const rawName =
    typeof input === "string"
      ? input
      : input && typeof input === "object"
        ? input.name
        : null;

  if (typeof rawName !== "string") return null;

  const name = rawName.trim().toUpperCase();

  return isAppRole(name) ? name : null;
};

/**
 * Normalizes any backend/JWT role shape into a deduplicated, deterministic
 * list ordered `ADMIN`, `PARTNER`, `CUSTOMER`.
 */
export const normalizeRoles = (input: unknown): AppRole[] => {
  const values = Array.isArray(input)
    ? input
    : typeof input === "string"
      ? [input]
      : [];

  const names = new Set<AppRole>();

  for (const value of values) {
    const role = normalizeRoleName(value as RoleInput);

    if (role) names.add(role);
  }

  return APP_ROLES.filter((role) => names.has(role));
};

export const hasRole = (roles: readonly AppRole[], role: AppRole): boolean =>
  roles.includes(role);

export const hasAnyRole = (
  roles: readonly AppRole[],
  required: readonly AppRole[]
): boolean => required.some((role) => roles.includes(role));

export interface RoleFlags {
  isAdmin: boolean;
  isPartner: boolean;
  isCustomer: boolean;
  hasRoles: boolean;
}

export const getRoleFlags = (roles: readonly AppRole[]): RoleFlags => ({
  isAdmin: roles.includes("ADMIN"),
  isPartner: roles.includes("PARTNER"),
  isCustomer: roles.includes("CUSTOMER"),
  hasRoles: roles.length > 0,
});

/**
 * Deterministic landing page for a role set. Multi-role users keep every role;
 * the portal switcher exposes the other portals, this only picks the first
 * accessible destination after sign-in.
 */
export const getDefaultLandingPath = (
  roles: readonly AppRole[]
): string => {
  if (roles.includes("ADMIN")) return "/admin/dashboard";
  if (roles.includes("PARTNER")) return "/partner/dashboard";
  if (roles.includes("CUSTOMER")) return "/customer/bookings";

  return "/";
};
