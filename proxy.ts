import { NextResponse, type NextRequest } from "next/server";

import { buildLoginPath } from "@/lib/auth/routes";
import {
  ACCESS_TOKEN_COOKIE,
  PROTECTED_AREAS,
  REFRESH_TOKEN_COOKIE,
  SESSION_COOKIE,
  authTokenCookieOptions,
  createSessionCookie,
  readSessionCookie,
  refreshTokensWithBackend,
  sessionCookieOptions,
  verifyAccessToken,
  type RefreshedTokens,
  type VerifiedSession,
} from "@/lib/auth/session";

const findProtectedArea = (pathname: string) =>
  PROTECTED_AREAS.find(
    (area) =>
      pathname === area.prefix || pathname.startsWith(`${area.prefix}/`)
  );

const clearSessionCookie = (response: NextResponse) => {
  response.cookies.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(0),
    maxAge: 0,
  });
};

const clearAuthCookies = (response: NextResponse) => {
  response.cookies.set(ACCESS_TOKEN_COOKIE, "", {
    ...authTokenCookieOptions(),
    maxAge: 0,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, "", {
    ...authTokenCookieOptions(),
    maxAge: 0,
  });
  clearSessionCookie(response);
};

const redirectToLogin = (
  request: NextRequest,
  options: { clearTokens?: boolean } = {}
) => {
  const loginPath = buildLoginPath(
    request.nextUrl.pathname,
    request.nextUrl.search
  );
  const response = NextResponse.redirect(new URL(loginPath, request.url));

  if (options.clearTokens) {
    clearAuthCookies(response);
  } else {
    // A cached session that no longer matches the access token is useless.
    clearSessionCookie(response);
  }

  return response;
};

const redirectToNotFound = (request: NextRequest) =>
  NextResponse.redirect(new URL("/404", request.url));

type AuthResolution =
  | {
      status: "resolved";
      accessToken: string;
      session: VerifiedSession;
      tokenHash: string;
      refreshedTokens: RefreshedTokens | null;
      needsSessionCookie: boolean;
    }
  | { status: "invalid" }
  | { status: "unavailable" };

/**
 * Resolves the current identity from the access token. An expired/invalid
 * access token is refreshed once when a refresh token is available; the
 * refreshed token still has to pass verification before access is granted.
 */
const resolveAuth = async (
  request: NextRequest,
  accessToken: string | undefined,
  refreshToken: string | undefined,
  acceptLanguage: string
): Promise<AuthResolution> => {
  if (accessToken) {
    const cachedSessionCookie = request.cookies.get(SESSION_COOKIE)?.value;
    const cachedSession = cachedSessionCookie
      ? readSessionCookie(cachedSessionCookie, accessToken)
      : null;

    if (cachedSession) {
      return {
        status: "resolved",
        accessToken,
        session: cachedSession,
        tokenHash: "",
        refreshedTokens: null,
        needsSessionCookie: false,
      };
    }

    const verification = await verifyAccessToken(
      accessToken,
      acceptLanguage
    );

    if (verification.status === "valid") {
      return {
        status: "resolved",
        accessToken,
        session: verification.session,
        tokenHash: verification.tokenHash,
        refreshedTokens: null,
        needsSessionCookie: true,
      };
    }

    if (verification.status === "unavailable") {
      return { status: "unavailable" };
    }
  }

  if (refreshToken) {
    const refreshResult = await refreshTokensWithBackend(
      refreshToken,
      acceptLanguage
    );

    if (refreshResult.status !== "refreshed") {
      return { status: refreshResult.status };
    }

    const verified = await verifyAccessToken(
      refreshResult.tokens.accessToken,
      acceptLanguage
    );

    if (verified.status !== "valid") {
      return { status: verified.status };
    }

    return {
      status: "resolved",
      accessToken: refreshResult.tokens.accessToken,
      session: verified.session,
      tokenHash: verified.tokenHash,
      refreshedTokens: refreshResult.tokens,
      needsSessionCookie: true,
    };
  }

  return { status: "invalid" };
};

/**
 * Server-side guard for the admin, partner and customer areas.
 *
 * Cookie *existence* is never enough. The access token is verified either
 * locally (when the shared JWT secret is configured) or by the backend, and
 * the roles used for authorization come from the verified token payload. The
 * signed HttpOnly session cookie is only a short-lived cache of that
 * verification, bound to the exact access token, so the backend is not called
 * on every navigation.
 *
 * An expired access token with a valid refresh token is refreshed here before
 * the role decision, so direct URL access does not bounce through /login.
 */
export async function proxy(request: NextRequest) {
  const area = findProtectedArea(request.nextUrl.pathname);

  if (!area) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return redirectToLogin(request);
  }

  const resolution = await resolveAuth(
    request,
    accessToken,
    refreshToken,
    request.headers.get("accept-language") ?? "en"
  );

  if (resolution.status !== "resolved") {
    return redirectToLogin(request, {
      clearTokens: resolution.status === "invalid",
    });
  }

  if (!area.roles.some((role) => resolution.session.roles.includes(role))) {
    // Authenticated but not authorized for this area. The session cookie is
    // kept: the same user may still be allowed somewhere else.
    return redirectToNotFound(request);
  }

  const response = NextResponse.next();

  if (resolution.refreshedTokens) {
    response.cookies.set(
      ACCESS_TOKEN_COOKIE,
      resolution.refreshedTokens.accessToken,
      authTokenCookieOptions()
    );
    response.cookies.set(
      REFRESH_TOKEN_COOKIE,
      resolution.refreshedTokens.refreshToken,
      authTokenCookieOptions()
    );
  }

  if (resolution.needsSessionCookie) {
    const newSessionCookie = createSessionCookie(
      resolution.session,
      resolution.tokenHash
    );

    response.cookies.set(
      SESSION_COOKIE,
      newSessionCookie.value,
      sessionCookieOptions(newSessionCookie.maxAge)
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/partner/:path*",
    "/customer/:path*",
    "/account/:path*",
    "/bookings/payment/:path*",
  ],
};
