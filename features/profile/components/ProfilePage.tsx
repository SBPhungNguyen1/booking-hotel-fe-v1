"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";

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
import { useTranslations } from "next-intl";

import { ProfilePageHeader } from "./ProfilePageHeader";
import { ProfileInformationCard } from "./ProfileInformationCard";
import { ProfileFormSection } from "./ProfileFormSection";
import { ProfileAvatar } from "./ProfileAvatar";

const INFO_DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

export const ProfilePage = () => {
  const { useProfileMe, useProfileUpdateMe } = useProfile();
  const { data, isLoading, isError } = useProfileMe();
  const { mutate: updateProfile, isPending } = useProfileUpdateMe();

  const { useImageUpload } = useMedia();
  const { mutate: uploadImage, isPending: isUploading } = useImageUpload();

  const profile: ProfileData | undefined = data?.data;

  const t = useTranslations("profile");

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

  const handleRemoveAvatar = () => {
    setValue("avatar_url", null, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = (values: ProfileUpdateFormValues) => {
    updateProfile(values, {
      onSuccess: () => {
        toast.add({
          type: "success",
          description: t("updated_success"),
          priority: "high",
        });
        setEditing(false);
      },
      onError: showErrorToast,
    });
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-2xl p-6">
        <div className="flex h-64 items-center justify-center">
          <span className="text-muted-foreground">{t("loading")}</span>
        </div>
      </div>
    );
  }
  if (isError || !profile) {
    return (
      <div className="mx-auto w-full max-w-2xl p-6 text-center">
        <h2 className="text-lg font-semibold text-destructive">
          {t("load_error")}
        </h2>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl p-6 space-y-6">
      {!editing ? (
        <>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {t("my_profile")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("manage_account")}
            </p>
          </div>

          <ProfilePageHeader
            name={profile.full_name}
            email={profile.email}
            avatarUrl={profile.avatar_url}
            isEmailVerified={profile.is_email_verified}
            onEdit={() => setEditing(true)}
          />

          <ProfileInformationCard
            items={[
              {
                label: t("phone"),
                value: profile.phone || t("not_available"),
                icon: PhoneIcon,
              },
              {
                label: t("email"),
                value: profile.email,
                icon: MailIcon,
              },
              {
                label: t("account_status"),
                value: t("status_active"),
              },
              {
                label: t("email_verification"),
                value: profile.is_email_verified
                  ? t("status_verified")
                  : t("status_unverified"),
              },
              {
                label: t("created_at"),
                value: INFO_DATE_FORMAT.format(new Date(profile.created_at)),
              },
              {
                label: t("updated_at"),
                value: INFO_DATE_FORMAT.format(new Date(profile.updated_at)),
              },
            ]}
          />

          <div className="flex gap-2">
            <Button type="button" onClick={() => setEditing(true)}>
              {t("edit_profile")}
            </Button>
            <Link
              href="/account/change-password"
              className="inline-flex items-center gap-1.5 rounded-md border border-input bg-transparent px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {t("change_password")}
            </Link>
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <ProfileFormSection
            title={t("account_information")}
            description={t("update_your_details")}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">{t("full_name")}</Label>
                <Input id="full_name" {...register("full_name")} />
                <ErrorInput inputError={errors.full_name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t("phone")}</Label>
                <Input id="phone" {...register("phone")} />
                <ErrorInput inputError={errors.phone} />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="email">{t("email")}</Label>
                <Input
                  id="email"
                  defaultValue={profile.email}
                  readOnly
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  {t("email_cannot_change")}
                </p>
              </div>
            </div>
          </ProfileFormSection>

          <ProfileFormSection title={t("avatar")} description={t("avatar_hint")}>
            <div className="flex flex-col items-center gap-4 md:flex-row md:items-start">
              <div className="relative">
                <ProfileAvatar
                  src={avatarUrl ?? profile.avatar_url}
                  name={profile.full_name}
                  size="lg"
                  onUpload={() => fileInputRef.current?.click()}
                  onRemove={handleRemoveAvatar}
                  uploading={isUploading}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={isUploading}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    handleAvatarChange(file);
                    event.target.value = "";
                  }}
                />
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 transition-colors"
                    aria-label={t("avatar_remove")}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {errors.avatar_url && (
                <p className="text-sm font-medium text-destructive">
                  {errors.avatar_url.message}
                </p>
              )}
            </div>
          </ProfileFormSection>

          <div className="flex gap-2">
            <Button type="submit" disabled={isPending || isUploading}>
              {isPending ? t("saving") : t("save")}
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

function PhoneIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M22 12c0-5-5-9-9-9s-9 4-9 9c0 1.3.2 2.6.5 3.8a3 3 0 000 1.8c0 1.3.2 2.6.5 3.8a3 3 0 000 1.8c0 1.3.2 2.6.5 3.8c.3.9 1 1.6 2.2 1.9 1.2.2 2.4-.5 2.8-1.3.6-1.2.9-2.5.9-3.8a3 3 0 000-1.8c0-1.3.2-2.6.5-3.8a3 3 0 000-1.8c0-1.3.2-2.6.5-3.8c.4-1.2 1.2-2 2.2-1.9 1.2-.2 2.4.5 2.8 1.3.6 1.2.9 2.5.9 3.8a3 3 0 000 1.8c0 1.3.2 2.6.5 3.8a3 3 0 000 1.8c0 1.3.2 2.6.5 3.8c.4 1.2 1.2 2 2.2 1.9 1.2.2 2.4-.5 2.8-1.3.6-1.2.9-2.5.9-3.8a3 3 0 000-1.8c0-1.3.2-2.6.5-3.8a3 3 0 000-1.8c0-1.3.2-2.6.5-3.8c.4-1.2 1.2-2 2.2-1.9 1.2-.2 2.4.5 2.8 1.3" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

export default ProfilePage;
