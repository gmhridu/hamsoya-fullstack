import { PAGINATION } from "@/lib/constants";

export const DEFAULT_CATEGORY_QUERY = {
  page: PAGINATION.PAGE,
  limit: PAGINATION.LIMIT,
  search: PAGINATION.SEARCH,
  sorted_by: "created_at" as const,
  sort_order: "desc" as const,
};
