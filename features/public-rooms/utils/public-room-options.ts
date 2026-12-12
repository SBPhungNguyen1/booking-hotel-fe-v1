import type { PublicRoomImage } from "../types/public-room.type";

export const sortRoomImages = (
  images: PublicRoomImage[] | undefined
): PublicRoomImage[] =>
  [...(images ?? [])].sort((a, b) => a.display_order - b.display_order);

export const getRoomThumbnail = (
  images: PublicRoomImage[] | undefined
): PublicRoomImage | null => sortRoomImages(images)[0] ?? null;

export const formatRoomPrice = (
  basePrice: string | number | null | undefined,
  currency: string | null | undefined
): string => {
  const amount =
    typeof basePrice === "number" ? basePrice : Number(basePrice ?? "");

  if (!Number.isFinite(amount)) {
    return [basePrice, currency].filter(Boolean).join(" ").trim();
  }

  const currencyCode = (currency ?? "").trim().toUpperCase();

  if (!currencyCode) {
    return new Intl.NumberFormat("vi-VN").format(amount);
  }

  const locale = currencyCode === "VND" ? "vi-VN" : "en-US";

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: currencyCode === "VND" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${new Intl.NumberFormat(locale).format(amount)} ${currencyCode}`;
  }
};

export const formatRoomSize = (
  roomSize: string | number | null | undefined
): string => {
  const value = String(roomSize ?? "").trim();

  if (!value) return "";
  if (/(m²|m2|sqm)/i.test(value)) return value;

  return `${value} m²`;
};

export const getRoomBedType = (bedType: string | null | undefined): string =>
  bedType?.trim() ?? "";
