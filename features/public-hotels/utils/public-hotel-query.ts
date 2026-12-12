import { HotelPublicQuery, HotelPublicSearchQuery } from "../types/public-hotel.type";

export interface PublicHotelSearchState {
  keyword: string;
  city: string;
  district: string;
  hotel_type: string;
  star_rating: string;
  amenity_ids: string[];
  page: number;
  limit: number;
  sort_by: string;
  sort_order: string;
  check_in_date?: string;
  check_out_date?: string;
  adults?: number;
  children?: number;
  rooms?: number;
  min_price?: number;
  max_price?: number;
}

export const DEFAULT_PUBLIC_HOTEL_STATE: PublicHotelSearchState = {
  keyword: "",
  city: "",
  district: "",
  hotel_type: "",
  star_rating: "",
  amenity_ids: [],
  page: 1,
  limit: 10,
  sort_by: "created_at",
  sort_order: "DESC",
};

const SEARCH_ONLY_KEYS: (keyof PublicHotelSearchState)[] = [
  "check_in_date",
  "check_out_date",
  "adults",
  "children",
  "rooms",
  "min_price",
  "max_price",
];

export const isPublicHotelSearchMode = (state: PublicHotelSearchState) =>
  SEARCH_ONLY_KEYS.some((key) => state[key] !== undefined);

const parsePositiveInt = (
  value: string | null,
  fallback: number,
  max?: number
): number => {
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  const int = Math.floor(parsed);
  return max ? Math.min(int, max) : int;
};

const parseOptionalNumber = (value: string | null): number | undefined => {
  if (value === null || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const isValidDateParam = (value: string | null): value is string =>
  !!value && DATE_PATTERN.test(value);

export function parsePublicHotelState(
  params: URLSearchParams
): PublicHotelSearchState {
  const checkIn = params.get("check_in_date");
  const checkOut = params.get("check_out_date");

  return {
    keyword: params.get("keyword") ?? "",
    city: params.get("city") ?? "",
    district: params.get("district") ?? "",
    hotel_type: params.get("hotel_type") ?? "",
    star_rating: params.get("star_rating") ?? "",
    amenity_ids: [
      ...params.getAll("amenity_ids"),
      ...params.getAll("amenity_ids[]"),
    ].filter(Boolean),
    page: parsePositiveInt(params.get("page"), DEFAULT_PUBLIC_HOTEL_STATE.page),
    limit: parsePositiveInt(
      params.get("limit"),
      DEFAULT_PUBLIC_HOTEL_STATE.limit,
      50
    ),
    sort_by: params.get("sort_by") || DEFAULT_PUBLIC_HOTEL_STATE.sort_by,
    sort_order:
      params.get("sort_order") === "ASC" ? "ASC" : DEFAULT_PUBLIC_HOTEL_STATE.sort_order,
    check_in_date: isValidDateParam(checkIn) ? checkIn : undefined,
    check_out_date: isValidDateParam(checkOut) ? checkOut : undefined,
    adults: parseOptionalNumber(params.get("adults")),
    children: parseOptionalNumber(params.get("children")),
    rooms: parseOptionalNumber(params.get("rooms")),
    min_price: parseOptionalNumber(params.get("min_price")),
    max_price: parseOptionalNumber(params.get("max_price")),
  };
}

/**
 * Serializes only the stay-related fields (dates and guests). Used when
 * navigating from hotel search/detail into the room listing so room filters
 * do not leak into the property page and vice versa.
 */
export function buildPublicStayQuery(
  state: Pick<
    PublicHotelSearchState,
    "check_in_date" | "check_out_date" | "adults" | "children" | "rooms"
  >
): string {
  const params = new URLSearchParams();

  if (state.check_in_date) params.set("check_in_date", state.check_in_date);
  if (state.check_out_date) params.set("check_out_date", state.check_out_date);
  if (state.adults !== undefined) params.set("adults", String(state.adults));
  if (state.children !== undefined) {
    params.set("children", String(state.children));
  }
  if (state.rooms !== undefined) params.set("rooms", String(state.rooms));

  return params.toString();
}

export function serializePublicHotelState(
  state: PublicHotelSearchState,
  overrides: Partial<PublicHotelSearchState> = {}
): URLSearchParams {
  const next = { ...state, ...overrides };
  const params = new URLSearchParams();

  if (next.keyword.trim()) params.set("keyword", next.keyword.trim());
  if (next.city.trim()) params.set("city", next.city.trim());
  if (next.district.trim()) params.set("district", next.district.trim());
  if (next.hotel_type) params.set("hotel_type", next.hotel_type);
  if (next.star_rating) params.set("star_rating", next.star_rating);
  next.amenity_ids.filter(Boolean).forEach((id) => params.append("amenity_ids", id));

  if (next.page > 1) params.set("page", String(next.page));
  if (next.limit !== DEFAULT_PUBLIC_HOTEL_STATE.limit) {
    params.set("limit", String(next.limit));
  }
  if (next.sort_by !== DEFAULT_PUBLIC_HOTEL_STATE.sort_by) {
    params.set("sort_by", next.sort_by);
  }
  if (next.sort_order !== DEFAULT_PUBLIC_HOTEL_STATE.sort_order) {
    params.set("sort_order", next.sort_order);
  }

  if (next.check_in_date) params.set("check_in_date", next.check_in_date);
  if (next.check_out_date) params.set("check_out_date", next.check_out_date);
  if (next.adults !== undefined) params.set("adults", String(next.adults));
  if (next.children !== undefined) params.set("children", String(next.children));
  if (next.rooms !== undefined) params.set("rooms", String(next.rooms));
  if (next.min_price !== undefined) params.set("min_price", String(next.min_price));
  if (next.max_price !== undefined) params.set("max_price", String(next.max_price));

  return params;
}

const applyCommonFilters = <
  T extends HotelPublicQuery | HotelPublicSearchQuery,
>(
  query: T,
  state: PublicHotelSearchState
): T => {
  query.page = state.page;
  query.limit = state.limit;
  query.sort_by = state.sort_by;
  query.sort_order = state.sort_order;
  query.include = "images";

  if (state.keyword.trim()) query.keyword = state.keyword.trim();
  if (state.city.trim()) query.city = state.city.trim();
  if (state.district.trim()) query.district = state.district.trim();
  if (state.hotel_type) query.hotel_type = state.hotel_type;
  if (state.star_rating) query.star_rating = state.star_rating;
  if (state.amenity_ids.length) query.amenity_ids = [...state.amenity_ids];

  return query;
};

export const buildPublicHotelListQuery = (
  state: PublicHotelSearchState
): HotelPublicQuery => applyCommonFilters(new HotelPublicQuery(), state);

export const buildPublicHotelSearchQuery = (
  state: PublicHotelSearchState
): HotelPublicSearchQuery => {
  const query = applyCommonFilters(new HotelPublicSearchQuery(), state);

  if (state.check_in_date) query.check_in_date = state.check_in_date;
  if (state.check_out_date) query.check_out_date = state.check_out_date;
  if (state.adults !== undefined) query.adults = state.adults;
  if (state.children !== undefined) query.children = state.children;
  if (state.rooms !== undefined) query.rooms = state.rooms;
  if (state.min_price !== undefined) query.min_price = state.min_price;
  if (state.max_price !== undefined) query.max_price = state.max_price;

  return query;
};

export const hasActivePublicHotelFilters = (
  state: PublicHotelSearchState
): boolean =>
  !!state.keyword.trim() ||
  !!state.city.trim() ||
  !!state.district.trim() ||
  !!state.hotel_type ||
  !!state.star_rating ||
  state.amenity_ids.length > 0 ||
  state.min_price !== undefined ||
  state.max_price !== undefined ||
  isPublicHotelSearchMode(state);
