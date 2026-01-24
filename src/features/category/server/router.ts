import { adminProcedure, baseProcedure, createTRPCRouter } from "@/trpc/init";
import {
  CategorySchema,
  AdminCategoryFilterSchema,
  UpdateCategorySchema,
} from "@/features/category/interface/category.interface";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import {
  eq,
  and,
  or,
  desc,
  asc,
  sql,
  ilike,
  gte,
  lte,
  count,
  SQL,
} from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import z from "zod";
import { findCategoryById, isSlugExists } from "@/utils/category-utils";

export const categoryRouters = createTRPCRouter({
  create: adminProcedure.input(CategorySchema).mutation(async ({ input }) => {
    const existingCategory = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, input.slug))
      .limit(1);

    if (existingCategory.length > 0) {
      throw new TRPCError({
        code: "CONFLICT",
        message: "Category with this slug already exists",
      });
    }

    const [newCategory] = await db
      .insert(categories)
      .values({
        name: input.name,
        description: input.description,
        image: input.image,
        product_count: input.product_count,
        slug: input.slug,
        is_active: input.is_active,
      })
      .returning();

    return {
      success: true,
      message: "Category created successfully",
      category: newCategory,
    };
  }),

  getCategory: baseProcedure
    .input(AdminCategoryFilterSchema)
    .query(async ({ input }) => {
      const offset = (input.page - 1) * input.limit;

      const whereConditions: SQL[] = [];

      const search = input.search?.trim();

      if (search) {
        whereConditions.push(
          or(
            ilike(categories.name, `%${search}%`),
            ilike(categories.description, `%${search}%`),
            ilike(categories.slug, `%${search}%`)
          )!
        );
      }

      if (input.is_active !== undefined) {
        whereConditions.push(eq(categories.is_active, input.is_active));
      }

      if (input.created_from) {
        whereConditions.push(gte(categories.created_at, input.created_from));
      }

      if (input.created_to) {
        whereConditions.push(lte(categories.created_at, input.created_to));
      }

      const whereClause =
        whereConditions.length > 0 ? and(...whereConditions) : undefined;

      const productCount = sql<number>`COALESCE(COUNT(${products.id}), 0)`;

      const sortableColumns = {
        name: categories.name,
        created_at: categories.created_at,
        updated_at: categories.updated_at,
        is_active: categories.is_active,
      };

      let orderByClause: SQL;

      if (input.sorted_by === "product_count") {
        orderByClause =
          input.sort_order === "asc" ? asc(productCount) : desc(productCount);
      } else {
        const column =
          sortableColumns[input.sorted_by as keyof typeof sortableColumns] ??
          categories.created_at;

        orderByClause = input.sort_order === "asc" ? asc(column) : desc(column);
      }

      const [categoriesData, totalResult] = await Promise.all([
        db
          .select({
            id: categories.id,
            name: categories.name,
            description: categories.description,
            image: categories.image,
            slug: categories.slug,
            is_active: categories.is_active,
            created_at: categories.created_at,
            updated_at: categories.updated_at,

            product_count: productCount,
            active_product_count: sql<number>`
              COALESCE(COUNT(CASE WHEN ${products.is_active} = true THEN 1 END), 0)
            `,
            featured_product_count: sql<number>`
              COALESCE(COUNT(CASE WHEN ${products.featured} = true THEN 1 END), 0)
            `,
            days_since_created: sql<number>`
              EXTRACT(DAY FROM AGE(NOW(), ${categories.created_at}))
            `,
          })
          .from(categories)
          .leftJoin(products, eq(categories.id, products.category))
          .where(whereClause)
          .groupBy(categories.id)
          .orderBy(orderByClause)
          .limit(input.limit)
          .offset(offset),

        db.select({ count: count() }).from(categories).where(whereClause),
      ]);

      const total = totalResult[0]?.count ?? 0;
      const totalPages = Math.ceil(total / input.limit);

      return {
        success: true,
        message: "Categories fetched successfully",
        categories: categoriesData,
        pagination: {
          page: input.page,
          limit: input.limit,
          total,
          totalPages,
          hasNext: input.page < totalPages,
          hasPrev: input.page > 1,
        },
      };
    }),

  getCategoryById: adminProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const category = await findCategoryById(input.id);

      if (!category) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Category not found",
        });
      }

      return {
        success: true,
        message: "Category fetched successfully",
        category,
      };
    }),

  updateCategory: adminProcedure
    .input(z.object({ id: z.string(), updateData: UpdateCategorySchema }))
    .mutation(async ({ input }) => {
      const existingCategory = await findCategoryById(input.id);

      if (!existingCategory) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Category not found",
        });
      }

      const validateData = UpdateCategorySchema.safeParse(input.updateData);

      if (!validateData.success)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: validateData.error.message,
        });

      if (
        validateData.data.slug &&
        validateData.data.slug !== existingCategory.slug
      ) {
        const slugExists = await isSlugExists(validateData.data.slug);

        if (slugExists) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Category with this slug already exists",
          });
        }
      }

      const [updatedCategory] = await db
        .update(categories)
        .set(validateData.data)
        .where(eq(categories.id, input.id))
        .returning();

      return {
        success: true,
        message: "Category updated successfully",
        category: updatedCategory,
      };
    }),
});
