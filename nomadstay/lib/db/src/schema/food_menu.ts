import { mysqlTable, serial, varchar, text, decimal, boolean } from "drizzle-orm/mysql-core";

export const foodMenuTable = mysqlTable("food_menu", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url").notNull(),
  category: varchar("category", { length: 50 }).notNull().default("lunch"),
  available: boolean("available").notNull().default(true),
});

export type FoodMenuItem = typeof foodMenuTable.$inferSelect;
