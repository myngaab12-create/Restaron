import { mysqlTable, serial, varchar, text, decimal, int, json, timestamp } from "drizzle-orm/mysql-core";

export const foodOrdersTable = mysqlTable("food_orders", {
  id: serial("id").primaryKey(),
  roomNumber: varchar("room_number", { length: 50 }).notNull(),
  guestName: varchar("guest_name", { length: 255 }).notNull(),
  guestEmail: varchar("guest_email", { length: 255 }),
  items: json("items").$type<Array<{ menuItemId: number; quantity: number; name: string; price: number }>>().notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("received"),
  estimatedTime: int("estimated_time").notNull().default(30),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type FoodOrder = typeof foodOrdersTable.$inferSelect;
