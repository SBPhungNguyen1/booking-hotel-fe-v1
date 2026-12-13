import { NextResponse, type NextRequest } from "next/server";

import {
  SESSION_COOKIE,
  createSessionCookie,
  sessionCookieOptions,
  verifyAccessToken,
} from "@/lib/auth/session";

const isSameOrigin = (request: NextRequest) => {
  const origin = request.headers.get("origin");

  if (!origin) return true;

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
};

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  let accessToken: unknown;

  try {
    const body = (await request.json()) as { accessToken?: unknown };
    accessToken = body.accessToken;
  } catch {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 }
    );
  }

  if (typeof accessToken !== "string" || accessToken.length === 0) {
    return NextResponse.json(
      { message: "An access token is required" },
      { status: 400 }
    );
  }

  const verification = await verifyAccessToken(
    accessToken,
    request.headers.get("accept-language") ?? "en"
  );

  if (verification.status === "unavailable") {
    return NextResponse.json(
      { message: "Session verification is temporarily unavailable" },
      { status: 503 }
    );
  }

  if (verification.status !== "valid") {
    return NextResponse.json(
      { message: "Invalid or expired access token" },
      { status: 401 }
    );
  }

  const { value, maxAge } = createSessionCookie(
    verification.session,
    verification.tokenHash
  );

  const response = NextResponse.json({ ok: true });

  response.cookies.set(SESSION_COOKIE, value, sessionCookieOptions(maxAge));

  return response;
}

export function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const response = new NextResponse(null, { status: 204 });

  response.cookies.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(0),
    maxAge: 0,
  });

  return response;
}
