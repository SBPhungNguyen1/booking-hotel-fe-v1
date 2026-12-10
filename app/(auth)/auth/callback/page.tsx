// "use client";

// import { useEffect, useRef } from "react";
// import { useRouter } from "next/navigation";
// import { AuthService } from "@/api/auth-service";

// // Điền theo RoleEnum của backend. Role đứng trước có độ ưu tiên cao hơn.
// const ROLE_REDIRECTS: { role: string; path: string }[] = [
//   { role: "ADMIN", path: "/admin" },
//   { role: "MANAGER", path: "/manager" },
//   { role: "CUSTOMER", path: "/" },
// ];
// const DEFAULT_PATH = "/";

// const getRedirectPath = (roles: string[]) =>
//   ROLE_REDIRECTS.find((item) => roles.includes(item.role))?.path ??
//   DEFAULT_PATH;

// export default function GoogleCallbackPage() {
//   const router = useRouter();
//   // React StrictMode chạy effect 2 lần ở dev, mà hash bị xóa sau lần đầu.
//   const handled = useRef(false);

//   useEffect(() => {
//     if (handled.current) return;
//     handled.current = true;

//     const params = new URLSearchParams(window.location.hash.slice(1));
//     const accessToken = params.get("access_token");
//     const refreshToken = params.get("refresh_token");
//     const roles = params.get("roles")?.split(",").filter(Boolean) ?? [];

//     window.history.replaceState(null, "", window.location.pathname);

//     if (!accessToken || !refreshToken) {
//       router.replace("/login?error=oauth_failed");
//       return;
//     }

//     AuthService.saveTokens(accessToken, refreshToken);
//     router.replace(getRedirectPath(roles));
//   }, [router]);

//   return (
//     <main className="flex min-h-dvh items-center justify-center">
//       <p className="text-sm text-muted-foreground">Signing you in...</p>
//     </main>
//   );
// }

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck, CircleAlert, ArrowLeft } from "lucide-react";

import { AuthService } from "@/api/auth-service";
import { SessionService } from "@/api/session-service";

const ROLE_REDIRECTS: { role: string; path: string }[] = [
  { role: "ADMIN", path: "/admin/dashboard" },
  { role: "PARTNER", path: "/partner/dashboard" },
  { role: "CUSTOMER", path: "/" },
];

const DEFAULT_PATH = "/";

const getRedirectPath = (roles: string[]) =>
  ROLE_REDIRECTS.find((item) => roles.includes(item.role))?.path ??
  DEFAULT_PATH;

export default function GoogleCallbackPage() {
  const router = useRouter();
  const handled = useRef(false);

  const [error] = useState(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const handleCallback = async () => {
      const params = new URLSearchParams(window.location.hash.slice(1));

      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      const roles = params.get("roles")?.split(",").filter(Boolean) ?? [];

      window.history.replaceState(null, "", window.location.pathname);

      if (!accessToken || !refreshToken) {
        router.replace("/login?error=oauth_failed");
        return;
      }

      try {
        AuthService.saveTokens(accessToken, refreshToken);
        await SessionService.establish(accessToken);
        router.replace(getRedirectPath(roles));
      } catch (error) {
        console.error("Failed to save OAuth tokens:", error);
        AuthService.clearTokens();
        router.replace("/login?error=oauth_failed");
      }
    };

    void handleCallback();
  }, [router]);

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f5f7fa] px-4 py-10">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-sky-100/70 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-gray-200/80 bg-white p-8 shadow-xl shadow-slate-200/50 sm:p-10">
          {/* Brand */}
          <div className="mb-9 flex items-center justify-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#003b95]">
              <span className="text-lg font-bold text-white">B</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-[#003b95]">
              Booking
              <span className="text-[#0071c2]">Hotel</span>
            </span>
          </div>

          {/* Status icon */}
          <div className="mb-6 flex justify-center">
            {error ? (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                <CircleAlert className="h-10 w-10 text-red-500" />
              </div>
            ) : (
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
                <div className="absolute inset-0 animate-ping rounded-full border border-blue-200 opacity-40" />
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
                  <Loader2 className="h-8 w-8 animate-spin text-[#0071c2]" />
                </div>
              </div>
            )}
          </div>

          {/* Heading */}
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-[#003580]">
              {error ? "Sign-in unsuccessful" : "Signing you in"}
            </h1>

            <p className="mx-auto max-w-xs text-sm leading-6 text-gray-500">
              {error
                ? "We couldn't verify your Google account. Please try signing in again."
                : "Your Google account has been received. We're securely preparing your account."}
            </p>
          </div>

          {/* Progress / Error */}
          {error ? (
            <button
              type="button"
              onClick={() => router.replace("/login")}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0071c2] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#005999] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </button>
          ) : (
            <div className="space-y-4">
              <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-[#0071c2]" />
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>Secure authentication in progress</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs leading-5 text-gray-400">
          Your account security is important to us.
          <br />
          Thank you for choosing BookingHotel.
        </p>
      </div>
    </main>
  );
}
