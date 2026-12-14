"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";

import {
  ProfileChangePasswordSchema,
  type ProfileChangePasswordFormValues,
} from "../types/profile.type";
import { useProfile } from "../hooks/use-profile";
import { showErrorToast } from "@/utils/show-error-toast";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "next-intl";

import { PasswordField } from "./PasswordField";

export const ChangePasswordPage = () => {
  const { useProfileChangePassword } = useProfile();
  const { mutate, isPending } = useProfileChangePassword();

  const t = useTranslations("profile");

  const {
    control,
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
          description: t("password_changed_success"),
          priority: "high",
        });
        reset();
      },
      onError: showErrorToast,
    });
  };

  return (
    <div className="mx-auto w-full max-w-md p-6">
      <div className="flex items-center gap-3 mb-2">
        <Lock className="h-5 w-5 text-[#0071c2]" />
        <h1 className="text-2xl font-bold tracking-tight">
          {t("change_password_title")}
        </h1>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("change_password_subtitle")}
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{t("security")}</CardTitle>
          <CardDescription>{t("security_description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Controller
              name="old_password"
              control={control}
              render={({ field }) => (
                <PasswordField
                  id="old_password"
                  label={t("current_password")}
                  placeholder={t("current_password_placeholder")}
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  error={errors.old_password?.message}
                  required
                />
              )}
            />
            <Controller
              name="new_password"
              control={control}
              render={({ field }) => (
                <PasswordField
                  id="new_password"
                  label={t("new_password")}
                  placeholder={t("new_password_placeholder")}
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  error={errors.new_password?.message}
                  hint={t("password_length_hint")}
                  required
                />
              )}
            />
            <Controller
              name="confirm_password"
              control={control}
              render={({ field }) => (
                <PasswordField
                  id="confirm_password"
                  label={t("confirm_new_password")}
                  placeholder={t("confirm_new_password_placeholder")}
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  error={errors.confirm_password?.message}
                  required
                />
              )}
            />
            <Separator />
            <div className="flex gap-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? t("changing") : t("change_password")}
              </Button>
              <Button type="button" variant="outline" onClick={() => reset()}>
                {t("reset")}
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-3.5 w-3.5 rounded-full bg-[#16a34a] text-[#16a34a]" />
          {t("secure_connection")}
        </CardFooter>
      </Card>
    </div>
  );
};

export default ChangePasswordPage;
