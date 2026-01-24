import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["USER", "SELLER", "ADMIN"]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    password_hash: text("password_hash"),
    role: roleEnum().default("USER"),
    phone_number: varchar("phone_number", { length: 255 }),
    profile_image_url: text("profile_image_url"),
    is_verified: boolean("is_verified").notNull().default(false),
    google_id: varchar("google_id", { length: 255 }).unique(),
    oauth_provider: varchar("oauth_provider", { length: 50 }),
    oauth_access_token: varchar("oauth_access_token"),
    oauth_refresh_token: varchar("oauth_refresh_token"),
    oauth_token_expires_at: timestamp("oauth_token_expires_at"),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_users_name").on(table.name),
    uniqueIndex("idx_users_email").on(table.email),
    uniqueIndex("idx_users_phone").on(table.phone_number),
  ]
);

export const refreshTokens = pgTable(
  "refresh_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token_hash: text("token_hash").notNull(),
    expires_at: timestamp("expires_at").notNull(),
    created_at: timestamp("created_at").defaultNow(),
    is_revoked: boolean("is_revoked").notNull().default(false),
    family_id: uuid("family_id").defaultRandom(), // For token family to handle reuse
  },
  (table) => [
    index("idx_refresh_tokens_user_id").on(table.user_id),
    index("idx_refresh_tokens_expires_at").on(table.expires_at),
  ]
);

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token_hash: text("token_hash").notNull(),
    expires_at: timestamp("expires_at").notNull(),
    created_at: timestamp("created_at").defaultNow(),
    used: boolean("used").notNull().default(false),
  },
  (table) => [
    index("idx_password_reset_tokens_user_id").on(table.user_id),
    index("idx_password_reset_tokens_expires_at").on(table.expires_at),
  ]
);

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  image: text("image"),
  product_count: integer("product_count").notNull().default(0),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  is_active: boolean("is_active").notNull().default(true),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").notNull().defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description").notNull(),
    price: integer("price").notNull(),
    original_price: integer("original_price"),
    images: jsonb("images").$type<string[]>().notNull().default([]),
    tags: jsonb("tags").$type<string[]>(),
    category: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    in_stock: boolean("in_stock").notNull().default(true),
    weight: varchar("weight", { length: 50 }),
    origin: varchar("origin", { length: 100 }),
    benefits: jsonb("benefits").$type<string[]>(),
    stock_quantity: integer("stock_quantity").notNull().default(0),
    featured: boolean("featured").notNull().default(false),
    is_active: boolean("is_active").notNull().default(true),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    meta_title: varchar("meta_title", { length: 255 }),
    meta_description: varchar("meta_description", { length: 255 }),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_products_id").on(table.id),
    index("idx_products_name").on(table.name),
    index("idx_products_category_id").on(table.category),
    index("idx_products_slug").on(table.slug),
  ]
);

export const categoryRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.category],
    references: [categories.id],
  }),
}));
