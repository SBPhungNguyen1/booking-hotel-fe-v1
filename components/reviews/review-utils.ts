/** Initials used by the avatar fallback when a reviewer has no avatar image. */
export const getReviewerInitials = (displayName: string | null | undefined) => {
  const parts = (displayName ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "?";

  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.charAt(0) ?? "" : "";

  return `${first}${last}`.toUpperCase();
};
