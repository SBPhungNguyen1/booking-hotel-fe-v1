import { NextResponse, type NextRequest } from "next/server";

import {
  ACCESS_TOKEN_COOKIE,
  PROTECTED_AREAS,
  SESSION_COOKIE,
  createSessionCookie,
  readSessionCookie,
  sessionCookieOptions,
  verifyAccessToken,
} from "@/lib/auth/session";

const findProtectedArea = (pathname: string) =>
  PROTECTED_AREAS.find(
    (area) =>
      pathname === area.prefix || pathname.startsWith(`${area.prefix}/`)
  );

const redirectToLogin = (request: NextRequest) => {
  const response = NextResponse.redirect(new URL("/login", request.url));

  // A cached session that no longer matches the access token is useless.
  response.cookies.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(0),
    maxAge: 0,
  });

  return response;
};

const redirectToNotFound = (request: NextRequest) =>
  NextResponse.redirect(new URL("/404", request.url));

/**
 * Server-side guard for the admin, partner and customer areas.
 *
 * Cookie *existence* is never enough. The access token is verified either
 * locally (when the shared JWT secret is configured) or by the backend, and
 * the roles used for authorization come from the verified token payload. The
 * signed HttpOnly session cookie is only a short-lived cache of that
 * verification, bound to the exact access token, so the backend is not called
 * on every navigation.
 */
export async function proxy(request: NextRequest) {
  const area = findProtectedArea(request.nextUrl.pathname);

  if (!area) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;

  if (!accessToken) {
    return redirectToLogin(request);
  }

  const cachedSessionCookie = request.cookies.get(SESSION_COOKIE)?.value;

  let session = cachedSessionCookie
    ? readSessionCookie(cachedSessionCookie, accessToken)
    : null;

  let newSessionCookie: { value: string; maxAge: number } | null = null;

  if (!session) {
    const verification = await verifyAccessToken(
      accessToken,
      request.headers.get("accept-language") ?? "en"
    );

    // Fail closed: an unverified token never grants access to a protected
    // page. When the backend is unreachable the user is sent to /login.
    if (verification.status !== "valid") {
      return redirectToLogin(request);
    }

    session = verification.session;
    newSessionCookie = createSessionCookie(
      verification.session,
      verification.tokenHash
    );
  }

  if (!area.roles.some((role) => session.roles.includes(role))) {
    // Authenticated but not authorized for this area. The session cookie is
    // kept: the same user may still be allowed somewhere else.
    return redirectToNotFound(request);
  }

  const response = NextResponse.next();

  if (newSessionCookie) {
    response.cookies.set(
      SESSION_COOKIE,
      newSessionCookie.value,
      sessionCookieOptions(newSessionCookie.maxAge)
    );
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/partner/:path*", "/customer/:path*", "/account/:path*", "/bookings/payment/:path*"],
};
