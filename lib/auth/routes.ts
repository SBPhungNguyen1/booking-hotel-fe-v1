import {
  APP_ROLES,
  hasAnyRole,
  type AppRole,
} from "@/lib/auth/roles";

/**
 * Client-side mirror of the server access matrix. The Proxy remains the
 * authoritative gate; this is used for navigation decisions and for validating
 * post-login return URLs so the client never redirects a user to a portal they
 * cannot open.
 */
export interface RouteAccessRule {
  prefix: string;
  roles: readonly AppRole[];
}

export const ROUTE_ACCESS_RULES: readonly RouteAccessRule[] = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/partner", roles: ["PARTNER"] },
  { prefix: "/customer", roles: ["CUSTOMER"] },
  // Stripe redirects customers back to these backend-configured paths, which
  // live outside /customer.
  { prefix: "/bookings/payment", roles: ["CUSTOMER"] },
  { prefix: "/account", roles: APP_ROLES },
];

const AUTH_ROUTE_PREFIXES = ["/login", "/register", "/auth"];

const LOCALE_PREFIXES = new Set(["en", "vi"]);

const pathMatchesPrefix = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/**
 * Locale-prefixed paths (`/en/admin`, `/vi/hotels`) must keep their prefix in
 * the final redirect but are matched against the same access rules.
 */
export const stripLocalePrefix = (pathname: string): string => {
  const [first, second] = pathname.split("/");

  if (first === "" && second && LOCALE_PREFIXES.has(second)) {
    const rest = pathname.slice(second.length + 1);

    return rest.length > 0 ? rest : "/";
  }

  return pathname;
};

export const getRouteAccessRule = (
  pathname: string
): RouteAccessRule | null => {
  const normalizedPathname = stripLocalePrefix(pathname);

  return (
    ROUTE_ACCESS_RULES.find((rule) =>
      pathMatchesPrefix(normalizedPathname, rule.prefix)
    ) ?? null
  );
};

export const isAuthRoute = (pathname: string): boolean => {
  const normalizedPathname = stripLocalePrefix(pathname);

  return AUTH_ROUTE_PREFIXES.some((prefix) =>
    pathMatchesPrefix(normalizedPathname, prefix)
  );
};

export const isPathAuthorized = (
  pathname: string,
  roles: readonly AppRole[]
): boolean => {
  const rule = getRouteAccessRule(pathname);

  if (!rule) return true;

  return hasAnyRole(roles, rule.roles);
};

/**
 * Returns a safe internal destination or `null`.
 *
 * Rejected: external URLs, protocol-relative URLs (`//evil.com`), backslash
 * tricks, malformed values, authentication pages (redirect loops), and routes
 * the current role set cannot access.
 */
export const sanitizeReturnUrl = (
  value: string | null | undefined,
  roles?: readonly AppRole[] | null
): string | null => {
  if (!value) return null;

  const candidate = value.trim();

  if (candidate.length === 0) return null;

  // Only absolute, internal paths. This rejects `https://…`, `//…`,
  // `/\evil`, and anything the browser could resolve to another origin.
  if (!candidate.startsWith("/")) return null;
  if (candidate.startsWith("//")) return null;
  if (candidate.includes("\\")) return null;
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(candidate)) return null;

  let url: URL;

  try {
    url = new URL(candidate, "http://internal.local");
  } catch {
    return null;
  }

  if (url.origin !== "http://internal.local") return null;
  if (!url.pathname.startsWith("/")) return null;
  if (isAuthRoute(url.pathname)) return null;
  if (roles && !isPathAuthorized(url.pathname, roles)) return null;

  return `${url.pathname}${url.search}${url.hash}`;
};

/**
 * Builds the login URL for an unauthenticated visit. The return URL is always
 * the current internal path, including its query string and locale prefix.
 */
export const buildLoginPath = (
  pathname: string,
  search = ""
): string => {
  const returnUrl = sanitizeReturnUrl(`${pathname}${search}`);

  if (!returnUrl) return "/login";

  return `/login?returnUrl=${encodeURIComponent(returnUrl)}`;
};
