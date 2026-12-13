import { pgTable, serial, text, integer, jsonb, timestamp, boolean, real, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const users = pgTable("tafsal_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull().default(""),
  phone: text("phone").notNull().default(""),
  role: text("role").notNull().default("customer"),
  favorites: jsonb("favorites").$type<number[]>().notNull().default([]),
  measurements: jsonb("measurements"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const sessions = pgTable("tafsal_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
export const products = pgTable("tafsal_products", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionAr: text("description_ar").notNull(),
  category: text("category").notNull(),
  fabric: text("fabric").notNull(),
  fabrics: jsonb("fabrics").$type<string[]>().notNull().default([]),
  price: real("price").notNull(),
  colors: jsonb("colors").$type<string[]>().notNull(),
  images: jsonb("images").$type<{url: string; color?: string}[]>().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  deleted: boolean("deleted").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const visits = pgTable("tafsal_visits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  ownerHash: text("owner_hash").notNull(),
  date: text("date").notNull(),
  slot: text("slot").notNull(),
  area: text("area").notNull(),
  phone: text("phone").notNull(),
});
export const orders = pgTable("tafsal_orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  number: text("number").notNull().unique(),
  status: text("status").notNull().default("Received"),
  items: jsonb("items").notNull(),
  address: jsonb("address").notNull(),
  payment: text("payment").notNull(),
  notes: text("notes").notNull().default(""),
  measurements: jsonb("measurements"),
  visitId: integer("visit_id").references(() => visits.id),
  subtotal: real("subtotal").notNull(),
  deliveryFee: real("delivery_fee").notNull(),
  total: real("total").notNull(),
  customerEmail: text("customer_email"),
  discountCode: text("discount_code"),
  discountAmount: real("discount_amount").notNull().default(0),
  demo: boolean("demo").notNull().default(true),
  checkoutKey: text("checkout_key").unique(),
  ownerHash: text("owner_hash").notNull(),
  estimatedDelivery: text("estimated_delivery").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const discountSignups = pgTable("tafsal_discount_signups", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  orderId: integer("order_id").references(() => orders.id),
});
export const uploads = pgTable("tafsal_uploads", {
  objectPath: text("object_path").primaryKey(),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
});
export const reviews = pgTable("tafsal_reviews", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  body: text("body").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("tafsal_review_unique_order_piece").on(table.orderId, table.productId)]);
export const insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
