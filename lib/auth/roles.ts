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
 * Single source of truth for the primary role shown in role-aware UI.
 *
 * `APP_ROLES` is deliberately ordered `ADMIN`, `PARTNER`, `CUSTOMER`, so the
 * first matching role implements the business priority
 * `ADMIN > PARTNER > CUSTOMER`. The input collection is never mutated and the
 * full role list must still be used for authorization decisions.
 */
export const getEffectiveRole = (
  roles: readonly AppRole[] | null | undefined
): AppRole | null => {
  if (!roles || roles.length === 0) return null;

  return APP_ROLES.find((role) => roles.includes(role)) ?? null;
};

/**
 * Primary destination for each effective role. Customers do not have a
 * dashboard: their primary next step is the partner registration flow.
 */
export const ROLE_DESTINATIONS = {
  ADMIN: "/admin/dashboard",
  PARTNER: "/partner/dashboard",
  CUSTOMER: "/customer/partner-register",
} as const satisfies Record<AppRole, string>;

export const getEffectiveRoleDestination = (
  roles: readonly AppRole[] | null | undefined
): string | null => {
  const role = getEffectiveRole(roles);

  return role ? ROLE_DESTINATIONS[role] : null;
};

/**
 * Deterministic landing page after sign-in. This intentionally differs from
 * `ROLE_DESTINATIONS` for customers, who land on their bookings instead of
 * being pushed into the partner registration flow.
 */
export const getDefaultLandingPath = (
  roles: readonly AppRole[]
): string => {
  switch (getEffectiveRole(roles)) {
    case "ADMIN":
      return ROLE_DESTINATIONS.ADMIN;
    case "PARTNER":
      return ROLE_DESTINATIONS.PARTNER;
    case "CUSTOMER":
      return "/customer/bookings";
    default:
      return "/";
  }
};
