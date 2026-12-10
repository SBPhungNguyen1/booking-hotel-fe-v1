import type { HotelStatus, HotelType } from "../types/hotel.type";

export const HOTEL_TYPE_VALUES: HotelType[] = [
  "HOTEL",
  "RESORT",
  "VILLA",
  "APARTMENT",
  "HOSTEL",
  "GUESTHOUSE",
];

export const HOTEL_STATUS_VALUES: HotelStatus[] = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
];

export const HOTEL_STAR_RATING_VALUES = ["1", "2", "3", "4", "5"] as const;

export const HOTEL_SORT_BY_OPTIONS: { value: string; labelKey: string }[] = [
  { value: "created_at", labelKey: "sort_created_at" },
  { value: "name", labelKey: "sort_name" },
  { value: "star_rating", labelKey: "sort_star_rating" },
];

export const HOTEL_SORT_ORDER_OPTIONS: {
  value: "ASC" | "DESC";
  labelKey: string;
}[] = [
  { value: "ASC", labelKey: "sort_asc" },
  { value: "DESC", labelKey: "sort_desc" },
];

// Tailwind classes for each workflow status, reused by badges in the list,
// detail page and action panels.
export const getHotelStatusClass = (status: HotelStatus) => {
  switch (status) {
    case "APPROVED":
      return "bg-[#e6f4e7] text-[#008009] hover:bg-[#e6f4e7] dark:bg-[#008009]/20 dark:text-[#7bd982]";
    case "PENDING_APPROVAL":
      return "bg-[#fff4e5] text-[#b25e00] hover:bg-[#fff4e5] dark:bg-[#b25e00]/20 dark:text-[#ffc46b]";
    case "REJECTED":
      return "bg-[#fde8ea] text-[#d4111e] hover:bg-[#fde8ea] dark:bg-[#d4111e]/20 dark:text-[#ff8b93]";
    case "SUSPENDED":
      return "bg-[#eceff4] text-[#4a5568] hover:bg-[#eceff4] dark:bg-white/10 dark:text-gray-200";
    case "DRAFT":
    default:
      return "bg-[#ebf3ff] text-[#003580] hover:bg-[#ebf3ff] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]";
  }
};

export const canSubmitHotel = (status: HotelStatus) =>
  status === "DRAFT" || status === "REJECTED";

export const canCancelHotelSubmission = (status: HotelStatus) =>
  status === "PENDING_APPROVAL";

export const canEditHotel = (status: HotelStatus) => status !== "SUSPENDED";
