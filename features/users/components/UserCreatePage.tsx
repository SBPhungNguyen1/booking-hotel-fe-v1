"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  ImagePlus,
  ShieldCheck,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import ErrorInput from "@/components/ErrorInput";

import useUser from "../hooks/use-user";
import useRole from "@/features/roles/hooks/use-role";
import Image from "next/image";

import useMedia from "@/features/media/hooks/use-media";

import {
  UserCreateSchema,
  type UserCreateFormValues,
} from "../types/user.type";

import type { RoleQuery } from "@/features/roles/types/role.type";
import { toast } from "@/components/ui/toast";

const USERS_URI = "/admin/users";
const BOOKING_BLUE = "#0071c2";

const roleQuery: RoleQuery = {
  page: 1,
  limit: 100,
  sort_by: "name",
  sort_order: "ASC",
};

export default function UserCreatePage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  // Hooks
  const { useUserCreate } = useUser();
  const { mutate: createUser, isPending } = useUserCreate();

  const { useRoleList } = useRole();
  const { data: roleData, isLoading: isLoadingRoles } = useRoleList(roleQuery);

  const roles = roleData?.data?.items ?? [];

  // Form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<UserCreateFormValues>({
    resolver: zodResolver(UserCreateSchema),
    defaultValues: {
      email: "",
      password: "",
      full_name: "",
      phone: "",
      avatar_url: "",
      role_ids: [],
    },
  });

  // Image
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { useImageUpload } = useMedia();
  const { mutate: uploadImage, isPending: isUploadingImage } = useImageUpload();
  const avatarUrl = useWatch({
    control,
    name: "avatar_url",
  });

  // Select image
  const handleAvatarChange = (file?: File) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.add({
        type: "error",
        description: "Only JPEG, PNG and WebP images are supported.",
        priority: "high",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.add({
        type: "error",
        description: "Image size must not exceed 10 MB.",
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

          setValue("avatar_url", uploadedUrl, {
            shouldValidate: true,
            shouldDirty: true,
          });
        },
      }
    );
  };

  //

  const selectedRoleIds = watch("role_ids") ?? [];

  const handleRoleChange = (roleId: string, checked: boolean) => {
    const nextRoleIds = checked
      ? [...selectedRoleIds, roleId]
      : selectedRoleIds.filter((id) => id !== roleId);

    setValue("role_ids", nextRoleIds, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmit = (data: UserCreateFormValues) => {
    createUser(
      {
        ...data,
        avatar_url: data.avatar_url?.trim() || null,
      },
      {
        onSuccess: () => {
          router.push(USERS_URI);
        },
      }
    );
  };

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(USERS_URI)}
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            Create user
          </h1>
          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            Create a new user account and assign roles.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >
          {/* Basic information */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              Basic information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Full name */}
              <div className="space-y-1.5">
                <Label htmlFor="full_name">Full name</Label>
                <Input
                  id="full_name"
                  placeholder="Enter full name"
                  autoComplete="name"
                  {...register("full_name")}
                />
                <ErrorInput inputError={errors.full_name} />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  autoComplete="email"
                  {...register("email")}
                />
                <ErrorInput inputError={errors.email} />
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter phone number"
                  autoComplete="tel"
                  {...register("phone")}
                />
                <ErrorInput inputError={errors.phone} />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    autoComplete="new-password"
                    className="pr-11"
                    {...register("password")}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#595959] hover:text-[#1a1a1a] dark:text-gray-400"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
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
                <Label>Avatar</Label>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Preview */}
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e7e7e7] bg-gray-50 dark:border-white/10 dark:bg-white/5">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt="User avatar"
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
                        {isUploadingImage ? "Uploading..." : "Choose image"}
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
                          Remove
                        </Button>
                      )}
                    </div>

                    <p className="text-xs text-[#595959] dark:text-gray-400">
                      JPEG, PNG or WebP. Maximum file size: 10 MB.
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
              Assign roles
            </h2>

            <p className="mb-4 text-sm text-[#595959] dark:text-gray-400">
              Select one or more roles for this user.
            </p>

            {isLoadingRoles ? (
              <p className="text-sm text-gray-500">Loading roles...</p>
            ) : roles.length === 0 ? (
              <p className="text-sm text-red-500">No roles available.</p>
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
              disabled={isPending}
              onClick={() => router.push(USERS_URI)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                isPending ||
                isUploadingImage ||
                isLoadingRoles ||
                roles.length === 0
              }
              className="text-white"
              style={{ backgroundColor: BOOKING_BLUE }}
            >
              {isPending ? "Creating..." : "Create user"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
