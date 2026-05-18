import { mysqlTable, serial, varchar, text, decimal, int, boolean, json } from "drizzle-orm/mysql-core";

export const roomsTable = mysqlTable("rooms", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  description: text("description").notNull(),
  pricePerNight: decimal("price_per_night", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url").notNull(),
  images: json("images").$type<string[]>().notNull().default([]),
  capacity: int("capacity").notNull().default(2),
  size: int("size").notNull().default(30),
  amenities: json("amenities").$type<string[]>().notNull().default([]),
  category: varchar("category", { length: 50 }).notNull().default("standard"),
  available: boolean("available").notNull().default(true),
});

export type Room = typeof roomsTable.$inferSelect;
