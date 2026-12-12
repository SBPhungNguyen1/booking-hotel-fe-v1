import { PublicRoomQuery } from "../types/public-room.type";

export interface PublicRoomSearchState {
  keyword: string;
  max_adults?: number;
  max_children?: number;
  bed_type: string;
  page: number;
  limit: number;
  sort_by: string;
  sort_order: string;
}

export const DEFAULT_PUBLIC_ROOM_STATE: PublicRoomSearchState = {
  keyword: "",
  bed_type: "",
  page: 1,
  limit: 9,
  sort_by: "created_at",
  sort_order: "DESC",
};

/**
 * Search params owned by the room listing. Anything else (stay dates, guest
 * counts, etc.) is preserved when the room filters change.
 */
export const PUBLIC_ROOM_QUERY_PARAM_KEYS = new Set<string>([
  "keyword",
  "max_adults",
  "max_children",
  "bed_type",
  "page",
  "limit",
  "sort_by",
  "sort_order",
  "is_active",
]);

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

const parseOptionalInt = (
  value: string | null,
  min: number
): number | undefined => {
  if (value === null || value.trim() === "") return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return undefined;
  const int = Math.floor(parsed);
  return int >= min ? int : undefined;
};

export function parsePublicRoomState(
  params: URLSearchParams
): PublicRoomSearchState {
  return {
    keyword: params.get("keyword")?.trim() ?? "",
    max_adults: parseOptionalInt(params.get("max_adults"), 1),
    max_children: parseOptionalInt(params.get("max_children"), 0),
    bed_type: params.get("bed_type")?.trim() ?? "",
    page: parsePositiveInt(
      params.get("page"),
      DEFAULT_PUBLIC_ROOM_STATE.page
    ),
    limit: parsePositiveInt(
      params.get("limit"),
      DEFAULT_PUBLIC_ROOM_STATE.limit,
      30
    ),
    sort_by: params.get("sort_by") || DEFAULT_PUBLIC_ROOM_STATE.sort_by,
    sort_order:
      params.get("sort_order") === "ASC"
        ? "ASC"
        : DEFAULT_PUBLIC_ROOM_STATE.sort_order,
  };
}

export function serializePublicRoomState(
  state: PublicRoomSearchState,
  overrides: Partial<PublicRoomSearchState> = {}
): URLSearchParams {
  const next = { ...state, ...overrides };
  const params = new URLSearchParams();

  if (next.keyword.trim()) params.set("keyword", next.keyword.trim());
  if (next.max_adults !== undefined) {
    params.set("max_adults", String(next.max_adults));
  }
  if (next.max_children !== undefined) {
    params.set("max_children", String(next.max_children));
  }
  if (next.bed_type.trim()) params.set("bed_type", next.bed_type.trim());

  if (next.page > 1) params.set("page", String(next.page));
  if (next.limit !== DEFAULT_PUBLIC_ROOM_STATE.limit) {
    params.set("limit", String(next.limit));
  }
  if (next.sort_by !== DEFAULT_PUBLIC_ROOM_STATE.sort_by) {
    params.set("sort_by", next.sort_by);
  }
  if (next.sort_order !== DEFAULT_PUBLIC_ROOM_STATE.sort_order) {
    params.set("sort_order", next.sort_order);
  }

  return params;
}

export function buildPublicRoomListQuery(
  state: PublicRoomSearchState
): PublicRoomQuery {
  const query = new PublicRoomQuery();

  query.page = state.page;
  query.limit = state.limit;
  query.sort_by = state.sort_by;
  query.sort_order = state.sort_order;

  // Public guests should never see inactive room types or be able to opt in
  // to them, so this filter is always enforced server-side.
  query.is_active = true;

  if (state.keyword.trim()) query.keyword = state.keyword.trim();
  if (state.max_adults !== undefined) query.max_adults = state.max_adults;
  if (state.max_children !== undefined) {
    query.max_children = state.max_children;
  }
  if (state.bed_type.trim()) query.bed_type = state.bed_type.trim();

  return query;
}

export const hasActivePublicRoomFilters = (
  state: PublicRoomSearchState
): boolean =>
  !!state.keyword.trim() ||
  state.max_adults !== undefined ||
  state.max_children !== undefined ||
  !!state.bed_type.trim();

/**
 * Copies params that the room listing does not own (stay dates, guest counts,
 * unknown-but-harmless search params) into the next room URL.
 */
export function appendPreservedPublicRoomParams(
  target: URLSearchParams,
  source: URLSearchParams
): URLSearchParams {
  source.forEach((value, key) => {
    if (!PUBLIC_ROOM_QUERY_PARAM_KEYS.has(key)) {
      target.append(key, value);
    }
  });

  return target;
}
