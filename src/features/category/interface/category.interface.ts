import z from "zod";

export const CategorySchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z
    .string()
    .min(5, "Description must be at least 5 characters")
    .optional(),
  image: z.string().optional(),
  product_count: z.number().default(0),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  is_active: z.boolean().default(true),
  created_by: z.string(),
});

export const UpdateCategorySchema = CategorySchema.partial()
  .omit({ created_by: true })
  .extend({
    updated_by: z.string(),
  });

export const AdminCategoryFilterSchema = z.object({
  page: z.number().min(1),
  limit: z.number().min(1),
  search: z.string().optional(),
  is_active: z.boolean().optional(),
  sorted_by: z
    .enum(["name", "created_at", "updated_at", "is_active", "product_count"])
    .optional(),
  sort_order: z.enum(["asc", "desc"]).optional(),
  created_from: z.date().optional(),
  created_to: z.date().optional(),
});

export interface AdminCategoryFilter
  extends z.infer<typeof AdminCategoryFilterSchema> {}

export type Category = z.infer<typeof CategorySchema>;
