"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";

import {
  ProfileChangePasswordSchema,
  type ProfileChangePasswordFormValues,
} from "../types/profile.type";
import { useProfile } from "../hooks/use-profile";
import { showErrorToast } from "@/utils/show-error-toast";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";

export const ChangePasswordPage = () => {
  const { useProfileChangePassword } = useProfile();
  const { mutate, isPending } = useProfileChangePassword();

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileChangePasswordFormValues>({
    resolver: zodResolver(ProfileChangePasswordSchema),
    defaultValues: {
      old_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit = (data: ProfileChangePasswordFormValues) => {
    mutate(data, {
      onSuccess: () => {
        toast.add({
          type: "success",
          description: "Password changed successfully.",
          priority: "high",
        });
        reset();
      },
      onError: showErrorToast,
    });
  };

  return (
    <div className="mx-auto w-full max-w-md p-6">
      <h1 className="text-2xl font-bold">Change Password</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Update your password to keep your account secure.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="old_password">Current Password</Label>
          <div className="relative mt-1">
            <Input
              id="old_password"
              type={showOld ? "text" : "password"}
              placeholder="Current password"
              {...register("old_password")}
            />
            <button
              type="button"
              onClick={() => setShowOld((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2"
              aria-label={showOld ? "Hide password" : "Show password"}
            >
              {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <ErrorInput inputError={errors.old_password} />
        </div>

        <div>
          <Label htmlFor="new_password">New Password</Label>
          <div className="relative mt-1">
            <Input
              id="new_password"
              type={showNew ? "text" : "password"}
              placeholder="New password"
              {...register("new_password")}
            />
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2"
              aria-label={showNew ? "Hide password" : "Show password"}
            >
              {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <ErrorInput inputError={errors.new_password} />
          <p className="mt-1 text-xs text-muted-foreground">
            At least 3 characters. Maximum 72 characters.
          </p>
        </div>

        <div>
          <Label htmlFor="confirm_password">Confirm New Password</Label>
          <div className="relative mt-1">
            <Input
              id="confirm_password"
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm new password"
              {...register("confirm_password")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <ErrorInput inputError={errors.confirm_password} />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Changing..." : "Change Password"}
          </Button>
          <Button type="button" variant="outline" onClick={() => reset()}>
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordPage;
