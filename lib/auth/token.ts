import { normalizeRoles, type AppRole } from "@/lib/auth/roles";

/**
 * Client-safe access-token decoder.
 *
 * This does NOT verify the signature; the Proxy verifies the token on the
 * server before granting access to protected routes. The decoded claims are
 * only used to render authentication-aware navigation and to pick a landing
 * page. Backend authorization remains authoritative.
 */

export interface AccessTokenClaims {
  sub: string | null;
  email: string | null;
  roles: AppRole[];
  exp: number | null;
}

const decodeBase64Url = (value: string): string | null => {
  try {
    if (typeof globalThis.atob !== "function") return null;

    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const binary = globalThis.atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
};

export const decodeAccessToken = (
  token: string | null | undefined
): AccessTokenClaims | null => {
  if (!token) return null;

  const parts = token.split(".");

  if (parts.length !== 3) return null;

  const decoded = decodeBase64Url(parts[1]);

  if (!decoded) return null;

  try {
    const payload = JSON.parse(decoded) as {
      sub?: unknown;
      email?: unknown;
      roles?: unknown;
      role?: unknown;
      exp?: unknown;
    };

    if (typeof payload !== "object" || payload === null) return null;

    const roles = normalizeRoles(payload.roles);
    const fallbackRoles =
      roles.length > 0 ? roles : normalizeRoles(payload.role);

    return {
      sub: typeof payload.sub === "string" ? payload.sub : null,
      email: typeof payload.email === "string" ? payload.email : null,
      roles: fallbackRoles,
      exp: typeof payload.exp === "number" ? payload.exp : null,
    };
  } catch {
    return null;
  }
};

/**
 * Treats a token as expired slightly early so navigation does not render an
 * authenticated shell with a token that expires while the page is painting.
 */
export const isAccessTokenExpired = (
  token: string | null | undefined,
  clockSkewSeconds = 30
): boolean => {
  const claims = decodeAccessToken(token);

  if (!claims || claims.exp === null) return true;

  return claims.exp * 1000 <= Date.now() + clockSkewSeconds * 1000;
};
