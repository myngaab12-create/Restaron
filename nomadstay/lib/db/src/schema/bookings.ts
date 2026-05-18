import { mysqlTable, serial, varchar, text, decimal, int, timestamp } from "drizzle-orm/mysql-core";

export const bookingsTable = mysqlTable("bookings", {
  id: serial("id").primaryKey(),
  roomId: int("room_id").notNull(),
  guestName: varchar("guest_name", { length: 255 }).notNull(),
  guestEmail: varchar("guest_email", { length: 255 }).notNull(),
  guestPhone: varchar("guest_phone", { length: 50 }),
  checkIn: varchar("check_in", { length: 30 }).notNull(),
  checkOut: varchar("check_out", { length: 30 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Booking = typeof bookingsTable.$inferSelect;
