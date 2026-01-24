import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function findCategoryById(categoryId: string) {
  const result = await db
    .select({
      id: categories.id,
      name: categories.name,
      description: categories.description,
      image: categories.image,
      slug: categories.slug,
      is_active: categories.is_active,
      created_at: categories.created_at,
      updated_at: categories.updated_at,

      product_count: sql<number>`COALESCE(COUNT(${products.id}), 0)`,
      active_product_count: sql<number>`
        COALESCE(COUNT(CASE WHEN ${products.is_active} = true THEN 1 END), 0)
      `,
      featured_product_count: sql<number>`
        COALESCE(COUNT(CASE WHEN ${products.featured} = true THEN 1 END), 0)
      `,
    })
    .from(categories)
    .leftJoin(products, eq(categories.id, products.category))
    .where(eq(categories.id, categoryId))
    .groupBy(categories.id)
    .limit(1);

  return result[0] ?? null;
}

export const isSlugExists = async (slug: string) => {
  const result = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);

  return result.length > 0;
};
