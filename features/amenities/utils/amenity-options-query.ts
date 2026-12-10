import { CategoryQuery } from "@/features/categories/types/category.type";

/**
 * Query used to load categories for the amenity category selectors and the
 * list filter. Categories are fetched through the existing category API.
 */
export const AMENITY_CATEGORY_OPTIONS_QUERY: CategoryQuery = (() => {
  const query = new CategoryQuery();

  query.page = 1;
  query.limit = 100;
  query.order = "ASC";

  return query;
})();
