"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { useCallback, useState } from "react";
import { loginSchema, type loginFormValues } from "../types/auth.type";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAuth from "../hooks/use-auth";
import ErrorInput from "@/components/ErrorInput";
import Image from "next/image";
import { AuthService } from "@/api/auth-service";
import { SessionService } from "@/api/session-service";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { getDefaultLandingPath } from "@/lib/auth/roles";
import { sanitizeReturnUrl } from "@/lib/auth/routes";
import {
  buildUserFromAccessToken,
  establishAuthSession,
} from "../session/auth-session";
import { toAuthUser } from "../utils/auth-user";
import { Turnstile } from "@marsidev/react-turnstile";
import { useTheme } from "next-themes";

// Color Booking.com
const BOOKING_NAVY = "#003580";
const BOOKING_BLUE = "#0071c2";
const BOOKING_BLUE_HOVER = "#00487a";

const BACKGROUND_IMAGE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80";

const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";

export const LoginPage = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);

  const { useAuthLogin } = useAuth();
  const { mutate: login, isPending } = useAuthLogin();

  const { resolvedTheme } = useTheme();
  // Đổi key => widget Turnstile được tạo lại => có token mới
  const [turnstileKey, setTurnstileKey] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<loginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      turnstileToken: "",
    },
  });

  // Token Turnstile chỉ dùng được 1 lần, nên cần reset sau mỗi lần submit thất bại
  const resetTurnstile = useCallback(() => {
    setTurnstileKey((key) => key + 1);
    setValue("turnstileToken", "", { shouldValidate: false });
  }, [setValue]);

  const onSubmit = (data: loginFormValues) => {
    login(data, {
      onSuccess: async (response) => {
        reset();

        const { access_token, refresh_token, user } = response.data;
        const normalizedUser = toAuthUser(user);
        const tokenUser = buildUserFromAccessToken(
          access_token,
          normalizedUser?.roles
        );

        const sessionUser = normalizedUser
          ? {
              ...normalizedUser,
              roles:
                normalizedUser.roles.length > 0
                  ? normalizedUser.roles
                  : tokenUser?.roles ?? [],
            }
          : tokenUser;

        if (!sessionUser) {
          AuthService.clearSession();
          resetTurnstile();
          return;
        }

        establishAuthSession(access_token, refresh_token, sessionUser);

        await SessionService.establish(access_token);

        queryClient.clear();

        const returnUrl = new URLSearchParams(window.location.search).get(
          "returnUrl"
        );
        const destination =
          sanitizeReturnUrl(returnUrl, sessionUser.roles) ??
          getDefaultLandingPath(sessionUser.roles);

        router.replace(destination);
      },
      onError: (error) => {
        console.error("Login failed:", error);
        resetTurnstile();
      },
    });
  };

  const handleGoogleLogin = () => {
    AuthService.googleLogin();
  };

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      {/* Bg */}
      <div
        aria-hidden
        className="absolute -inset-4 -z-10 bg-cover bg-center blur-[6px]"
        style={{ backgroundImage: `url(${BACKGROUND_IMAGE})` }}
      />
      {/* Overlay */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background: `linear-gradient(to bottom, ${BOOKING_NAVY}e6 0%, ${BOOKING_NAVY}99 40%, ${BOOKING_NAVY}b3 100%)`,
        }}
      />

      {/* Header Booking.com */}
      <header className="w-full">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4">
          <Link
            href="#"
            className="text-2xl font-bold tracking-tight text-white"
          >
            Booking<span style={{ color: "#6bb9f0" }}>.com</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex flex-1 items-center justify-center px-4 py-4">
        <div className="w-full max-w-[400px] rounded-[4px] bg-white p-6 shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
          <h1 className="text-2xl font-bold text-[#1a1a1a]">Sign in</h1>
          <p className="mt-1 text-sm text-[#595959]">
            Sign in to continue to your account.
          </p>

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="mt-4 space-y-3"
          >
            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-semibold">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                autoComplete="email"
                {...register("email")}
              />
              <ErrorInput inputError={errors.email} />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-semibold">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className={`pr-11`}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#595959] hover:text-[#1a1a1a]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              <ErrorInput inputError={errors.password} />
            </div>

            {/* Turnstile */}
            <div className="space-y-1.5">
              <div
                role="group"
                aria-label="Security verification"
                className="overflow-hidden [&_iframe]:mx-auto [&_iframe]:block"
              >
                <Turnstile
                  key={turnstileKey}
                  siteKey={SITE_KEY}
                  options={{
                    language: "en",
                    theme: resolvedTheme === "dark" ? "dark" : "light",
                    size: "flexible",
                  }}
                  onSuccess={(value) =>
                    setValue("turnstileToken", value, { shouldValidate: true })
                  }
                  onExpire={() =>
                    setValue("turnstileToken", "", { shouldValidate: true })
                  }
                  onError={() =>
                    setValue("turnstileToken", "", { shouldValidate: true })
                  }
                />
              </div>
              <ErrorInput inputError={errors.turnstileToken} />
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between pt-1">
              {/* <div className="flex items-center gap-2">
                <Checkbox id="remember-me" />
                <Label
                  htmlFor="remember-me"
                  className="cursor-pointer text-sm font-normal"
                >
                  Remember me
                </Label>
              </div>
              <Link
                href="/forgot-password"
                className="text-sm text-[#0071c2] hover:underline"
              >
                Forgot password?
              </Link> */}
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              disabled={isPending}
              className="w-full text-base font-semibold"
              style={{ backgroundColor: BOOKING_BLUE }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = BOOKING_BLUE_HOVER)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = BOOKING_BLUE)
              }
            >
              {isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          {/* Separator */}
          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e7e7e7]" />
            <span className="text-xs text-[#595959]">
              or use one of these options
            </span>
            <div className="h-px flex-1 bg-[#e7e7e7]" />
          </div>

          {/* Google */}
          <Button
            type="button"
            onClick={handleGoogleLogin}
            variant="outline"
            className="flex w-full items-center justify-center gap-2"
          >
            <Image
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt=""
              width={18}
              height={18}
            />
            Continue with Google
          </Button>

          <div className="mt-4 border-t border-[#e7e7e7] pt-4 text-center text-sm text-[#595959]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#0071c2] hover:underline"
            >
              Create one
            </Link>
          </div>
        </div>
      </main>

      <footer className="px-4 pb-3 text-center text-xs text-white/80">
        Copyright © {new Date().getFullYear()}. All rights reserved.
      </footer>
    </div>
  );
};
