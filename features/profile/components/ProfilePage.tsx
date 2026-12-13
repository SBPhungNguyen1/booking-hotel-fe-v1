"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X } from "lucide-react";

import {
  ProfileUpdateSchema,
  type ProfileData,
  type ProfileUpdateFormValues,
} from "../types/profile.type";
import { useProfile } from "../hooks/use-profile";
import useMedia from "@/features/media/hooks/use-media";
import { showErrorToast } from "@/utils/show-error-toast";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";

export const ProfilePage = () => {
  const { useProfileMe, useProfileUpdateMe } = useProfile();
  const { data, isLoading, isError } = useProfileMe();
  const { mutate: updateProfile, isPending } = useProfileUpdateMe();

  const router = useRouter();

  const { useImageUpload } = useMedia();
  const { mutate: uploadImage, isPending: isUploading } = useImageUpload();

  const profile: ProfileData | undefined = data?.data;

  const [editing, setEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<ProfileUpdateFormValues>({
    resolver: zodResolver(ProfileUpdateSchema),
    defaultValues: { full_name: "", phone: "", avatar_url: null },
  });

  useEffect(() => {
    if (profile && !editing) {
      reset({
        full_name: profile.full_name,
        phone: profile.phone,
        avatar_url: profile.avatar_url,
      });
    }
  }, [profile, editing, reset]);

  const avatarUrl = useWatch({ control, name: "avatar_url" });

  const handleAvatarChange = (file?: File) => {
    if (!file) return;
    uploadImage({ file, purpose: "AVATAR" }, {
      onSuccess: (response) => {
        const url = (response as { data?: { data?: { url?: string } } })?.data?.data?.url;
        if (!url) return;
        setValue("avatar_url", url, { shouldValidate: true, shouldDirty: true });
      },
      onError: showErrorToast,
    });
  };

  const onSubmit = (values: ProfileUpdateFormValues) => {
    updateProfile(values, {
      onSuccess: () => {
        toast.add({ type: "success", description: "Profile updated successfully.", priority: "high" });
        setEditing(false);
      },
      onError: showErrorToast,
    });
  };

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (isError || !profile) return <div className="p-6">Failed to load profile.</div>;

  return (
    <div className="mx-auto w-full max-w-2xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your account information.</p>
      </div>

      {!editing ? (
        <div className="rounded-md border p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 overflow-hidden rounded-full border bg-gray-50">
              {profile.avatar_url ? (
                <Image src={profile.avatar_url} alt="avatar" fill unoptimized className="object-cover" />
              ) : (
                <ImagePlus className="m-auto mt-6 h-8 w-8 text-gray-400" />
              )}
            </div>
            <div>
              <p className="text-lg font-semibold">{profile.full_name}</p>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              <p className="text-xs text-muted-foreground">
                {profile.is_email_verified ? "Email verified" : "Email not verified"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <p><span className="font-medium">Phone:</span> {profile.phone || "-"}</p>
            <p><span className="font-medium">Created:</span> {profile.created_at}</p>
            <p><span className="font-medium">Updated:</span> {profile.updated_at}</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setEditing(true)}>Edit Profile</Button>
            <Button variant="outline" onClick={() => router.push("/account/change-password")}>
              Change Password
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-md border p-6 space-y-4">
          <div>
            <Label htmlFor="full_name">Full Name</Label>
            <Input id="full_name" {...register("full_name")} />
            <ErrorInput inputError={errors.full_name} />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" {...register("phone")} />
            <ErrorInput inputError={errors.phone} />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={profile.email} disabled />
          </div>
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 overflow-hidden rounded-full border bg-gray-50">
              {avatarUrl ? <Image src={avatarUrl} alt="avatar" fill unoptimized className="object-cover" /> : null}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={isUploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                handleAvatarChange(f);
                e.target.value = "";
              }}
            />
            <Button type="button" variant="outline" disabled={isUploading} onClick={() => fileInputRef.current?.click()}>
              {isUploading ? "Uploading..." : "Upload Avatar"}
            </Button>
            {avatarUrl && (
              <Button type="button" variant="outline" onClick={() => setValue("avatar_url", null, { shouldValidate: true, shouldDirty: true })}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          <ErrorInput inputError={errors.avatar_url} />

          <div className="flex gap-2">
            <Button type="submit" disabled={isPending || isUploading}>
              {isPending ? "Saving..." : "Save"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProfilePage;
