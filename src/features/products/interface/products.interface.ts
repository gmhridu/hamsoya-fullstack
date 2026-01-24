import z from "zod";

export const ProductSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.number().min(0, "Price must be at least 0").int().positive(),
  original_price: z
    .number()
    .min(0, "Original price must be at least 0")
    .int()
    .positive()
    .nullable()
    .optional(),
  category: z.string(),
  images: z.array(z.string()),
  tags: z.array(z.string()).nullable().optional(),
  weight: z.string().nullable().optional(),
  origin: z.string().nullable().optional(),
  benefits: z.array(z.string()).nullable().optional(),
  in_stock: z.boolean().optional().default(true),
  stock_quantity: z
    .number()
    .min(0, "Stock quantity must be at least 0")
    .int()
    .positive()
    .optional()
    .default(0),
  featured: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
  slug: z.string(),
  meta_title: z.string().optional(),
  meta_description: z.string().optional(),
  created_by: z.string(),
});

export const GetProductSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  featured: z.boolean().optional(),
  in_stock: z.boolean().optional(),
  is_active: z.boolean().optional(),
  low_stock: z.boolean().optional(),
  stock_threshold: z.number().optional(),
  price_min: z.number().optional(),
  price_max: z.number().optional(),
  created_from: z.date().optional(),
  created_to: z.date().optional(),
  include_deleted: z.boolean().optional(),
  sort_by: z
    .enum([
      "name",
      "price",
      "stock_quantity",
      "created_at",
      "updated_at",
      "featured",
      "rating",
      "sales_count",
    ])
    .optional(),
  sort_order: z.enum(["asc", "desc"]).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
});
