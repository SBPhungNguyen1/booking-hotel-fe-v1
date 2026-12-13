"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

import { getReviewerInitials } from "./review-utils";

interface ReviewAvatarProps {
  displayName: string | null | undefined;
  avatarUrl?: string | null;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export default function ReviewAvatar({
  displayName,
  avatarUrl,
  size = "default",
  className,
}: ReviewAvatarProps) {
  return (
    <Avatar size={size} className={cn(className)}>
      {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
      <AvatarFallback className="bg-[#ebf3ff] text-xs font-semibold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        {getReviewerInitials(displayName)}
      </AvatarFallback>
    </Avatar>
  );
}
