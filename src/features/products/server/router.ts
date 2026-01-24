import { adminProcedure, baseProcedure, createTRPCRouter } from "@/trpc/init";
import {
  GetProductSchema,
  ProductSchema,
} from "@/features/products/interface/products.interface";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { and, asc, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import z from "zod";

export const productRouters = createTRPCRouter({
  create: adminProcedure.input(ProductSchema).mutation(async ({ input }) => {
    const [product] = await db.insert(products).values(input).returning();

    return product;
  }),

  get: baseProcedure.input(GetProductSchema).query(async ({ input }) => {
    const {
      search,
      category,
      featured,
      in_stock,
      is_active,
      low_stock,
      stock_threshold = 10,
      price_min,
      price_max,
      created_from,
      created_to,
      include_deleted = false,
      sort_by = "created_at",
      sort_order = "desc",
      page = 1,
      limit = 20,
    } = input;

    const where: any[] = [];

    if (typeof is_active === "boolean")
      where.push(eq(products.is_active, is_active));
    if (typeof featured === "boolean")
      where.push(eq(products.featured, featured));
    if (typeof in_stock === "boolean")
      where.push(eq(products.in_stock, in_stock));
    if (low_stock)
      where.push(sql`${products.stock_quantity} <= ${stock_threshold}`);
    if (category) where.push(eq(products.category, category));
    if (price_min != null) where.push(gte(products.price, price_min));
    if (price_max != null) where.push(lte(products.price, price_max));
    if (created_from)
      where.push(gte(products.created_at, new Date(created_from)));
    if (created_to) where.push(lte(products.created_at, new Date(created_to)));
    if (search) {
      const s = `%${search}%`;
      where.push(or(ilike(products.name, s), ilike(products.description, s)));
    }

    const whereExpr = where.length ? and(...where) : undefined;

    let orderByExpr;
    const order = sort_order === "asc" ? asc : desc;
    switch (sort_by) {
      case "name":
        orderByExpr = order(products.name);
        break;
      case "price":
        orderByExpr = order(products.price);
        break;
      case "stock_quantity":
        orderByExpr = order(products.stock_quantity);
        break;
      case "updated_at":
        orderByExpr = order(products.updated_at);
        break;
      case "featured":
        orderByExpr = order(products.featured);
        break;
      // case "rating": orderByExpr = sql`AVG(${reviews.rating}) ${sortOrder.toUpperCase()}`; break;
      // case "sales_count": orderByExpr = sql`COALESCE(SUM(${orderItems.quantity}), 0) ${sort_order.toUpperCase()}`; break;
      case "created_at":
      default:
        orderByExpr = order(products.created_at);
        break;
    }

    const offset = (page - 1) * limit;

    const rows = await db
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        price: products.price,
        original_price: products.original_price,
        category: products.category,
        images: products.images,
        tags: products.tags,
        weight: products.weight,
        origin: products.origin,
        benefits: products.benefits,
        in_stock: products.in_stock,
        stock_quantity: products.stock_quantity,
        featured: products.featured,
        is_active: products.is_active,
        created_at: products.created_at,
        updated_at: products.updated_at,

        category_details: {
          id: categories.id,
          name: categories.name,
          description: categories.description,
          image: categories.image,
          slug: categories.slug,
          is_active: categories.is_active,
          created_at: categories.created_at,
          updated_at: categories.updated_at,
        },

        // averageRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
        // reviewCount: sql<number>`COUNT(${reviews.id})`,
        // salesCount: sql<number>`COALESCE(SUM(${orderItems.quantity}), 0)`,
        is_low_stock: sql<boolean>`CASE WHEN ${products.stock_quantity} <= 10 THEN true ELSE false END`,
      })
      .from(products)
      .leftJoin(categories, eq(products.category, categories.id))
      // .leftJoin(
      //   reviews,
      //   and(eq(reviews.product_id, products.id), isNull(reviews.deleted_at))
      // )
      // .leftJoin(orderItems, eq(orderItems.product_id, products.id))
      .where(whereExpr)
      .groupBy(products.id, categories.id)
      .orderBy(orderByExpr)
      .limit(limit)
      .offset(offset);

    // Total count
    const totalRows = await db
      .select({ total: sql<number>`COUNT(DISTINCT ${products.id})` })
      .from(products)
      // .leftJoin(categories, eq(products.category_id, categories.id))
      // .leftJoin(
      //   reviews,
      //   and(eq(reviews.product_id, products.id), isNull(reviews.deleted_at))
      // )
      // .leftJoin(orderItems, eq(orderItems.product_id, products.id))
      .where(whereExpr);

    const total = totalRows[0]?.total ?? 0;
    const totalPages = Math.ceil(total / limit);

    return {
      products: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }),

  getProductById: adminProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .query(async ({ input }) => {
      const rows = await db
        .select({
          id: products.id,
          name: products.name,
          description: products.description,
          price: products.price,
          original_price: products.original_price,
          category: products.category,
          images: products.images,
          tags: products.tags,
          weight: products.weight,
          origin: products.origin,
          benefits: products.benefits,
          in_stock: products.in_stock,
          stock_quantity: products.stock_quantity,
          featured: products.featured,
          is_active: products.is_active,
          created_at: products.created_at,
          updated_at: products.updated_at,

          category_details: {
            id: categories.id,
            name: categories.name,
            description: categories.description,
            image: categories.image,
            slug: categories.slug,
            is_active: categories.is_active,
            created_at: categories.created_at,
            updated_at: categories.updated_at,
          },

          // averageRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
          // reviewCount: sql<number>`COUNT(${reviews.id})`,
          // salesCount: sql<number>`COALESCE(SUM(${orderItems.quantity}), 0)`,
          is_low_stock: sql<boolean>`CASE WHEN ${products.stock_quantity} <= 10 THEN true ELSE false END`,
        })
        .from(products)
        .leftJoin(categories, eq(products.category, categories.id))
        // .leftJoin(
        //   reviews,
        //   and(eq(reviews.product_id, products.id))
        // )
        // .leftJoin(orderItems, eq(orderItems.product_id, products.id))
        .where(eq(products.id, input.id))
        .groupBy(products.id, categories.id)
        .limit(1);

      if (!rows.length) throw new Error("Product not found");
      return rows[0];
    }),
});
