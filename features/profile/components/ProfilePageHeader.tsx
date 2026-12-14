"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ProfileAvatar } from "./ProfileAvatar";
import { useTranslations } from "next-intl";

interface ProfilePageHeaderProps {
  name: string;
  email: string;
  avatarUrl: string | null | undefined;
  isEmailVerified: boolean;
  onEdit: () => void;
}

export function ProfilePageHeader({
  name,
  email,
  avatarUrl,
  isEmailVerified,
  onEdit,
}: ProfilePageHeaderProps) {
  const t = useTranslations("profile");

  return (
    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
      <div className="flex flex-col items-center lg:items-start gap-4">
        <ProfileAvatar src={avatarUrl} name={name} size="lg" />

        <div className="text-center lg:text-left">
          <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{email}</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors">
            {isEmailVerified ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                {t("email_verified")}
              </>
            ) : (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-[#ca8a04]" />
                {t("email_unverified")}
              </>
            )}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full lg:w-auto">
        <Button type="button" onClick={onEdit} className="flex-1 lg:w-auto">
          {t("edit_profile")}
        </Button>
        <Link
          href="/account/change-password"
          className="inline-flex items-center gap-1.5 rounded-md border border-input bg-transparent px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          {t("change_password")}
        </Link>
      </div>
    </div>
  );
}
