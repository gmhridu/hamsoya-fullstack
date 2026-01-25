import { PAGINATION } from "@/lib/constants";

// shared/featured-products.ts
export const FEATURED_PRODUCTS_QUERY = {
  page: PAGINATION.PAGE,
  limit: PAGINATION.LIMIT,
  featured: true,
  is_active: true,
  sort_by: "created_at" as const,
  sort_order: "desc" as const,
};
