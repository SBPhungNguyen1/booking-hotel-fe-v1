import { format, parseISO } from "date-fns";

import type {
  HotelPublicAmenityItem,
  HotelPublicImageItem,
  HotelPublicItem,
} from "../types/public-hotel.type";

export const PUBLIC_HOTEL_SORT_OPTIONS: {
  value: string;
  labelKey: string;
}[] = [
  { value: "created_at:DESC", labelKey: "sort_recommended" },
  { value: "created_at:ASC", labelKey: "sort_oldest" },
  { value: "name:ASC", labelKey: "sort_name_asc" },
  { value: "name:DESC", labelKey: "sort_name_desc" },
  { value: "star_rating:DESC", labelKey: "sort_star_desc" },
  { value: "star_rating:ASC", labelKey: "sort_star_asc" },
];

export const parseStarRating = (
  value: number | string | null
): number | null => {
  if (value === null || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

export const getHotelThumbnail = (
  images: HotelPublicImageItem[] | undefined
): HotelPublicImageItem | null => {
  if (!images?.length) return null;
  return (
    images.find((image) => image.is_thumbnail) ??
    [...images].sort((a, b) => a.display_order - b.display_order)[0] ??
    null
  );
};

export const sortHotelImages = (
  images: HotelPublicImageItem[] | undefined
): HotelPublicImageItem[] =>
  [...(images ?? [])].sort((a, b) => a.display_order - b.display_order);

export const formatHotelLocation = (
  hotel: Pick<
    HotelPublicItem,
    "address" | "ward" | "district" | "city" | "country"
  >
): string =>
  [hotel.address, hotel.ward, hotel.district, hotel.city, hotel.country]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");

export const getLocalizedName = (
  item: { name_en: string; name_vi: string },
  language: string | undefined
): string => (language === "vi" ? item.name_vi : item.name_en) || item.name_en;

export const formatDateParam = (date: Date): string => format(date, "yyyy-MM-dd");

export const parseDateParam = (value: string | undefined): Date | undefined => {
  if (!value) return undefined;
  const parsed = parseISO(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

export const formatDisplayDate = (value: string | undefined): string => {
  const date = parseDateParam(value);
  return date ? format(date, "EEE, MMM d, yyyy") : "";
};

export const groupAmenitiesByCategory = (
  amenities: HotelPublicAmenityItem[]
): { categoryId: string; category: HotelPublicAmenityItem["category"] | null; items: HotelPublicAmenityItem[] }[] => {
  const groups = new Map<
    string,
    {
      categoryId: string;
      category: HotelPublicAmenityItem["category"] | null;
      items: HotelPublicAmenityItem[];
    }
  >();

  for (const amenity of amenities) {
    const categoryId = amenity.category?.id ?? amenity.category_id ?? "other";
    const existing = groups.get(categoryId);
    if (existing) {
      existing.items.push(amenity);
    } else {
      groups.set(categoryId, {
        categoryId,
        category: amenity.category ?? null,
        items: [amenity],
      });
    }
  }

  return [...groups.values()].sort((a, b) => {
    const orderA = a.category?.display_order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.category?.display_order ?? Number.MAX_SAFE_INTEGER;
    return orderA - orderB;
  });
};
