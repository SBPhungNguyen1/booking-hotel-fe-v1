import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { normalizeRoles } from "@/lib/auth/roles";

// ========================
// CONSTANTS
// ========================

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

// HttpOnly cookie that caches a *verified* session so Proxy does not have to
// call the backend on every navigation.
export const SESSION_COOKIE = "booking_session";

const SESSION_TTL_SECONDS = 5 * 60;
const BACKEND_TIMEOUT_MS = 5000;

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Used to sign the session cookie. Set `AUTH_SESSION_SECRET` in production so
 * every server instance can verify the same cookie. The random fallback keeps
 * local development working; a cookie signed with another instance's fallback
 * simply fails verification and the Proxy re-checks the access token.
 */
const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET ?? randomBytes(32).toString("hex");

// ========================
// TYPES
// ========================

interface JwtPayload {
  sub?: string;
  email?: string;
  roles?: unknown;
  role?: unknown;
  exp?: number;
  [claim: string]: unknown;
}

export interface VerifiedSession {
  sub: string;
  roles: string[];
  exp: number;
}

export type TokenVerification =
  | {
      status: "valid";
      session: VerifiedSession;
      tokenHash: string;
    }
  | { status: "invalid" }
  | { status: "unavailable" };

export interface ProtectedArea {
  prefix: string;
  roles: string[];
}

// ADMIN routes require ADMIN; PARTNER routes require PARTNER; CUSTOMER routes
// require CUSTOMER. A user with multiple roles can access every area allowed
// by their roles.
export const PROTECTED_AREAS: ProtectedArea[] = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/partner", roles: ["PARTNER"] },
  { prefix: "/customer", roles: ["CUSTOMER"] },
  { prefix: "/account", roles: ["ADMIN", "PARTNER", "CUSTOMER"] },
  // Stripe redirects customers back to the backend-configured
  // STRIPE_SUCCESS_URL / STRIPE_CANCEL_URL paths, outside /customer.
  { prefix: "/bookings/payment", roles: ["CUSTOMER"] },
];

// ========================
// HELPERS
// ========================

const toBase64Url = (value: string | Buffer) =>
  Buffer.from(value).toString("base64url");

const fromBase64Url = (value: string) => Buffer.from(value, "base64url");

const safeEqual = (a: Buffer, b: Buffer) =>
  a.length === b.length && timingSafeEqual(a, b);

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("base64url");

const decodeJwt = (token: string): JwtPayload | null => {
  const parts = token.split(".");

  if (parts.length !== 3) return null;

  try {
    const payload = JSON.parse(
      fromBase64Url(parts[1]).toString("utf8")
    ) as JwtPayload;

    return typeof payload === "object" && payload !== null ? payload : null;
  } catch {
    return null;
  }
};

const extractRoles = (payload: JwtPayload): string[] => {
  const roles = normalizeRoles(payload.roles);

  // Compatibility with tokens issued before roles became an array.
  if (roles.length > 0) return roles;

  return normalizeRoles(payload.role);
};

const toVerifiedSession = (payload: JwtPayload): VerifiedSession | null => {
  const now = Math.floor(Date.now() / 1000);

  if (
    typeof payload.sub !== "string" ||
    typeof payload.exp !== "number" ||
    payload.exp <= now
  ) {
    return null;
  }

  const roles = extractRoles(payload);

  // A verified token without roles is still an authenticated identity. The
  // access matrix in `PROTECTED_AREAS` then denies every role-protected area
  // instead of treating the user as signed out (which would loop them through
  // /login).
  return { sub: payload.sub, roles, exp: payload.exp };
};

const getJwtSecret = () => process.env.AUTH_JWT_SECRET ?? process.env.JWT_SECRET;

/**
 * Optional fast path: when the shared HS256 secret is available server-side,
 * verify the token locally instead of asking the backend.
 */
const verifyJwtSignature = (token: string, secret: string) => {
  const parts = token.split(".");

  if (parts.length !== 3) return false;

  try {
    const header = JSON.parse(
      fromBase64Url(parts[0]).toString("utf8")
    ) as { alg?: string };

    if (header.alg !== "HS256") return false;

    const expected = createHmac("sha256", secret)
      .update(`${parts[0]}.${parts[1]}`)
      .digest();

    return safeEqual(expected, fromBase64Url(parts[2]));
  } catch {
    return false;
  }
};

const verifyWithBackend = async (
  token: string,
  acceptLanguage: string
): Promise<boolean | null> => {
  if (!API_URL) return null;

  try {
    const response = await fetch(`${API_URL}/api/profiles/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Accept-Language": acceptLanguage,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS),
    });

    if (response.status === 401 || response.status === 403) return false;
    if (!response.ok) return null;

    return true;
  } catch {
    return null;
  }
};

/**
 * Verifies an access token and extracts the roles the backend signed into it.
 *
 * - With `AUTH_JWT_SECRET`/`JWT_SECRET`: local HS256 verification.
 * - Without it: the backend verifies the token through `GET /api/profiles/me`;
 *   only then are the JWT claims (including roles) trusted.
 */
export const verifyAccessToken = async (
  token: string,
  acceptLanguage = "en"
): Promise<TokenVerification> => {
  const payload = decodeJwt(token);

  if (!payload) return { status: "invalid" };

  const session = toVerifiedSession(payload);

  if (!session) return { status: "invalid" };

  const jwtSecret = getJwtSecret();

  if (jwtSecret) {
    return verifyJwtSignature(token, jwtSecret)
      ? { status: "valid", session, tokenHash: hashToken(token) }
      : { status: "invalid" };
  }

  const backendResult = await verifyWithBackend(token, acceptLanguage);

  if (backendResult === null) return { status: "unavailable" };
  if (backendResult === false) return { status: "invalid" };

  return { status: "valid", session, tokenHash: hashToken(token) };
};

// ========================
// SERVER-SIDE TOKEN REFRESH
// ========================

export interface RefreshedTokens {
  accessToken: string;
  refreshToken: string;
}

export type TokenRefreshResult =
  | { status: "refreshed"; tokens: RefreshedTokens }
  | { status: "invalid" }
  | { status: "unavailable" };

/**
 * Exchanges a refresh token during a protected navigation. This lets a direct
 * URL visit survive an expired access token without bouncing the user through
 * /login first. The refreshed access token is still verified before access is
 * granted.
 */
export const refreshTokensWithBackend = async (
  refreshToken: string,
  acceptLanguage = "en"
): Promise<TokenRefreshResult> => {
  if (!API_URL) return { status: "unavailable" };

  try {
    const response = await fetch(
      `${API_URL.replace(/\/+$/, "")}/api/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": acceptLanguage,
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
        signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS),
      }
    );

    if (response.status === 401 || response.status === 403) {
      return { status: "invalid" };
    }

    if (!response.ok) {
      return { status: "unavailable" };
    }

    const payload = (await response.json()) as {
      data?: { access_token?: unknown; refresh_token?: unknown };
    };

    const accessToken = payload.data?.access_token;

    if (typeof accessToken !== "string" || accessToken.length === 0) {
      return { status: "invalid" };
    }

    const newRefreshToken =
      typeof payload.data?.refresh_token === "string" &&
      payload.data.refresh_token.length > 0
        ? payload.data.refresh_token
        : refreshToken;

    return {
      status: "refreshed",
      tokens: { accessToken, refreshToken: newRefreshToken },
    };
  } catch {
    return { status: "unavailable" };
  }
};

/**
 * Client-accessible authentication cookies (js-cookie writes the same
 * attributes). Kept here so the Proxy/route handler and browser agree.
 */
export const authTokenCookieOptions = () => ({
  httpOnly: false,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

// ========================
// SIGNED SESSION COOKIE
// ========================

interface SessionCookiePayload extends VerifiedSession {
  tokenHash: string;
  issuedAt: number;
}

const sign = (value: string) =>
  createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");

export const createSessionCookie = (
  session: VerifiedSession,
  tokenHash: string
): { value: string; maxAge: number } => {
  const now = Math.floor(Date.now() / 1000);

  const maxAge = Math.max(
    1,
    Math.min(SESSION_TTL_SECONDS, session.exp - now)
  );

  const payload: SessionCookiePayload = {
    ...session,
    tokenHash,
    issuedAt: now,
  };

  const encoded = toBase64Url(JSON.stringify(payload));

  return { value: `${encoded}.${sign(encoded)}`, maxAge };
};

/**
 * Returns the cached session only when the cookie is untampered, unexpired and
 * was issued for the exact access token currently in the cookie. A refreshed
 * token therefore invalidates the cache automatically.
 */
export const readSessionCookie = (
  value: string,
  accessToken: string
): VerifiedSession | null => {
  const [encoded, signature] = value.split(".");

  if (!encoded || !signature) return null;

  try {
    if (!safeEqual(fromBase64Url(signature), fromBase64Url(sign(encoded)))) {
      return null;
    }

    const payload = JSON.parse(
      fromBase64Url(encoded).toString("utf8")
    ) as SessionCookiePayload;

    const now = Math.floor(Date.now() / 1000);

    if (
      typeof payload.sub !== "string" ||
      !Array.isArray(payload.roles) ||
      typeof payload.exp !== "number" ||
      typeof payload.issuedAt !== "number" ||
      typeof payload.tokenHash !== "string"
    ) {
      return null;
    }

    if (payload.exp <= now || payload.issuedAt + SESSION_TTL_SECONDS <= now) {
      return null;
    }

    if (payload.tokenHash !== hashToken(accessToken)) return null;

    return {
      sub: payload.sub,
      roles: payload.roles.filter(
        (role): role is string => typeof role === "string"
      ),
      exp: payload.exp,
    };
  } catch {
    return null;
  }
};

export const sessionCookieOptions = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});
