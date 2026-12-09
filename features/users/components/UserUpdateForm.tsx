"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";

import { Eye, EyeOff, ImagePlus, ShieldCheck, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useUser from "../hooks/use-user";
import useRole from "@/features/roles/hooks/use-role";
import useMedia from "@/features/media/hooks/use-media";

import {
  UserUpdateSchema,
  type UserItem,
  type UserUpdateFormValues,
} from "../types/user.type";

import type { RoleQuery } from "@/features/roles/types/role.type";

interface UserUpdateFormProps {
  user: UserItem;
}

const USERS_URI = "/admin/users";
const BOOKING_BLUE = "#0071c2";

const roleQuery: RoleQuery = {
  page: 1,
  limit: 100,
  sort_by: "name",
  sort_order: "ASC",
};

export default function UserUpdateForm({ user }: UserUpdateFormProps) {
  const t = useTranslations("index");

  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);

  // Hooks
  const { useUserUpdate } = useUser();
  const { mutate: updateUser, isPending: isUpdating } = useUserUpdate();

  const { useRoleList } = useRole();
  const { data: roleData, isLoading: isLoadingRoles } = useRoleList(roleQuery);

  const roles = roleData?.data?.items ?? [];

  // Form
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<UserUpdateFormValues>({
    resolver: zodResolver(UserUpdateSchema),
    defaultValues: {
      email: user.email,
      password: "",
      full_name: user.full_name,
      phone: user.phone ?? "",
      avatar_url: user.avatar_url ?? "",
      role_ids: user.roles.map((role) => role.id),
    },
  });

  // Avatar
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { useImageUpload } = useMedia();
  const { mutate: uploadImage, isPending: isUploadingImage } = useImageUpload();

  const avatarUrl = useWatch({
    control,
    name: "avatar_url",
  });

  const handleAvatarChange = (file?: File) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.add({
        type: "error",
        description: t("user_form.avatar.invalid_type"),
        priority: "high",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.add({
        type: "error",
        description: t("user_form.avatar.max_size"),
        priority: "high",
      });
      return;
    }

    uploadImage(
      {
        file,
        purpose: "AVATAR",
      },
      {
        onSuccess: (response) => {
          const uploadedUrl = response.data.data.url;

          if (!uploadedUrl) {
            toast.add({
              type: "error",
              description: t("user_form.avatar.upload_error"),
              priority: "high",
            });
            return;
          }

          setValue("avatar_url", uploadedUrl, {
            shouldValidate: true,
            shouldDirty: true,
          });
        },
      }
    );
  };

  // Role assignment
  const selectedRoleIds =
    useWatch({
      control,
      name: "role_ids",
    }) ?? [];

  const handleRoleChange = (roleId: string, checked: boolean) => {
    const nextRoleIds = checked
      ? [...selectedRoleIds, roleId]
      : selectedRoleIds.filter((id) => id !== roleId);

    setValue("role_ids", nextRoleIds, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // Submit
  const onSubmit = (data: UserUpdateFormValues) => {
    const { password, ...rest } = data;

    updateUser(
      {
        id: user.id,
        data: {
          ...rest,
          avatar_url: data.avatar_url?.trim() || null,
          ...(password?.trim() ? { password: password.trim() } : {}),
        },
      },
      {
        onSuccess: () => {
          router.push(USERS_URI);
        },
      }
    );
  };

  return (
    <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Basic information */}
        <div>
          <h2 className="mb-4 text-base font-semibold text-[#003580] dark:text-white">
            {t("user_form.basic_information")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Full name */}
            <div className="space-y-1.5">
              <Label htmlFor="full_name">{t("full_name")}</Label>

              <Input
                id="full_name"
                placeholder={t("user_form.placeholders.full_name")}
                autoComplete="name"
                {...register("full_name")}
              />

              <ErrorInput inputError={errors.full_name} />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email">{t("email")}</Label>

              <Input
                id="email"
                type="email"
                placeholder={t("user_form.placeholders.email")}
                autoComplete="email"
                {...register("email")}
              />

              <ErrorInput inputError={errors.email} />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="phone">{t("phone")}</Label>

              <Input
                id="phone"
                type="tel"
                placeholder={t("user_form.placeholders.phone")}
                autoComplete="tel"
                {...register("phone")}
              />

              <ErrorInput inputError={errors.phone} />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="password">{t("user_form.new_password")}</Label>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("user_form.placeholders.current_password")}
                  autoComplete="new-password"
                  className="pr-11"
                  {...register("password")}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#595959] hover:text-[#1a1a1a] dark:text-gray-400"
                  aria-label={
                    showPassword
                      ? t("user_form.hide_password")
                      : t("user_form.show_password")
                  }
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

            {/* Avatar */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label>{t("user_form.avatar.label")}</Label>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* Preview */}
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e7e7e7] bg-gray-50 dark:border-white/10 dark:bg-white/5">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={t("user_form.avatar.alt")}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-8 w-8 text-gray-400" />
                  )}
                </div>

                {/* Upload actions */}
                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isUploadingImage}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      handleAvatarChange(file);
                      e.target.value = "";
                    }}
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="mr-2 h-4 w-4" />
                      {isUploadingImage
                        ? t("user_form.avatar.uploading")
                        : t("user_form.avatar.choose")}
                    </Button>

                    {avatarUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isUploadingImage}
                        onClick={() =>
                          setValue("avatar_url", "", {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
                      >
                        <X className="mr-2 h-4 w-4" />
                        {t("user_form.avatar.remove")}
                      </Button>
                    )}
                  </div>

                  <p className="text-xs text-[#595959] dark:text-gray-400">
                    {t("user_form.avatar.hint")}
                  </p>
                </div>
              </div>

              <ErrorInput inputError={errors.avatar_url} />
            </div>
          </div>
        </div>

        {/* Role assignment */}
        <div className="border-t border-[#e7e7e7] pt-5 dark:border-white/10">
          <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <ShieldCheck className="h-5 w-5" />
            {t("user_form.assign_roles")}
          </h2>

          <p className="mb-4 text-sm text-[#595959] dark:text-gray-400">
            {t("user_form.role_hint")}
          </p>

          {isLoadingRoles ? (
            <p className="text-sm text-gray-500">
              {t("user_form.loading_roles")}
            </p>
          ) : roles.length === 0 ? (
            <p className="text-sm text-red-500">{t("user_form.no_roles")}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {roles.map((role) => (
                <label
                  key={role.id}
                  htmlFor={`role-${role.id}`}
                  className="flex cursor-pointer items-start gap-3 rounded-md border border-[#e7e7e7] p-3 transition-colors hover:border-[#0071c2] hover:bg-[#ebf3ff]/50 dark:border-white/10 dark:hover:bg-white/5"
                >
                  <Checkbox
                    id={`role-${role.id}`}
                    checked={selectedRoleIds.includes(role.id)}
                    onCheckedChange={(checked) =>
                      handleRoleChange(role.id, checked === true)
                    }
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1a1a1a] dark:text-gray-100">
                      {role.name}
                    </p>

                    <p className="mt-1 text-xs text-[#595959] dark:text-gray-400">
                      {role.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}

          <ErrorInput inputError={errors.role_ids} />
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-5 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isUpdating}
            onClick={() => router.push(USERS_URI)}
          >
            {t("cancel")}
          </Button>

          <Button
            type="submit"
            disabled={
              isUpdating ||
              isUploadingImage ||
              isLoadingRoles ||
              roles.length === 0
            }
            className="text-white"
            style={{ backgroundColor: BOOKING_BLUE }}
          >
            {isUpdating
              ? t("user_form.updating")
              : t("user_form.update.submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
