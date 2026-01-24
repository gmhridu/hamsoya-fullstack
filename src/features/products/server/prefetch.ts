// shared/featured-products.ts
export const FEATURED_PRODUCTS_QUERY = {
  page: 1,
  limit: 4,
  featured: true,
  is_active: true,
  sort_by: "created_at",
  sort_order: "desc",
} as const;
