"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";

import { RegisterSchema, type RegisterFormValues } from "../types/auth.type";

import useAuth from "../hooks/use-auth";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { Button } from "@/components/ui/button";

// Color Booking.com
const BOOKING_NAVY = "#003580";
const BOOKING_BLUE = "#0071c2";
const BOOKING_BLUE_HOVER = "#00487a";

const BACKGROUND_IMAGE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80";

const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";

export const RegisterPage = () => {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  // Đổi key => widget Turnstile được tạo lại => có token mới
  const [turnstileKey, setTurnstileKey] = useState(0);

  const { useAuthRegister } = useAuth();
  const { mutate: registerUser, isPending } = useAuthRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      email: "",
      password: "",
      confirm_password: "",
      full_name: "",
      phone: "",
      role: "CUSTOMER",
      turnstileToken: "",
    },
  });

  // Token Turnstile chỉ dùng được 1 lần, nên cần reset sau mỗi lần submit thất bại
  const resetTurnstile = useCallback(() => {
    setTurnstileKey((key) => key + 1);
    setValue("turnstileToken", "", { shouldValidate: false });
  }, [setValue]);

  const onSubmit = (data: RegisterFormValues) => {
    registerUser(data, {
      onSuccess: () => {
        reset();
        router.push("/login");
      },
      onError: () => {
        resetTurnstile();
      },
    });
  };

  const passwordToggleClass =
    "absolute right-3 top-1/2 -translate-y-1/2 text-[#595959] hover:text-[#1a1a1a]";

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      {/* Background */}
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

      {/* Header */}
      <header className="w-full">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-white"
          >
            Booking
            <span style={{ color: "#6bb9f0" }}>.com</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <div className="w-full max-w-[440px] rounded-[4px] bg-white p-6 shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
          <h1 className="text-2xl font-bold text-[#1a1a1a]">
            Create an account
          </h1>

          <p className="mt-1 text-sm text-[#595959]">
            Create your account to start exploring and booking your next trip.
          </p>

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="mt-5 space-y-3"
          >
            {/* Full name */}
            <div className="space-y-1.5">
              <Label htmlFor="full_name" className="text-sm font-semibold">
                Full name
              </Label>

              <Input
                id="full_name"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                {...register("full_name")}
              />

              <ErrorInput inputError={errors.full_name} />
            </div>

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

            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-sm font-semibold">
                Phone number
              </Label>

              <Input
                id="phone"
                type="tel"
                placeholder="Enter your 10-digit phone number"
                autoComplete="tel"
                maxLength={10}
                {...register("phone")}
              />

              <ErrorInput inputError={errors.phone} />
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
                  autoComplete="new-password"
                  className={`pr-11`}
                  {...register("password")}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={passwordToggleClass}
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

            {/* Confirm password */}
            <div className="space-y-1.5">
              <Label
                htmlFor="confirm_password"
                className="text-sm font-semibold"
              >
                Confirm password
              </Label>

              <div className="relative">
                <Input
                  id="confirm_password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`pr-11`}
                  {...register("confirm_password")}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className={passwordToggleClass}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <ErrorInput inputError={errors.confirm_password} />
            </div>

            {/* Turnstile */}
            <div className="space-y-1.5">
              <div className="w-full [&_iframe]:!w-full">
                <Turnstile
                  key={turnstileKey}
                  siteKey={SITE_KEY}
                  className="w-full"
                  options={{
                    language: "en",
                    theme: "light",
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

            {/* Register button */}
            <Button
              type="submit"
              disabled={isPending}
              className="w-full text-base font-semibold mt-2"
              style={{ backgroundColor: BOOKING_BLUE }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = BOOKING_BLUE_HOVER;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = BOOKING_BLUE;
              }}
            >
              {isPending ? "Creating account..." : "Create account"}
            </Button>
          </form>

          {/* Login link */}
          <div className="mt-5 border-t border-[#e7e7e7] pt- text-center text-sm text-[#595959]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#0071c2] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-4 pb-3 text-center text-xs text-white/80">
        Copyright © {new Date().getFullYear()}. All rights reserved.
      </footer>
    </div>
  );
};
