import { mysqlTable, serial, varchar, text, int } from "drizzle-orm/mysql-core";

export const reviewsTable = mysqlTable("reviews", {
  id: serial("id").primaryKey(),
  guestName: varchar("guest_name", { length: 255 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(),
  rating: int("rating").notNull(),
  comment: text("comment").notNull(),
  roomName: varchar("room_name", { length: 255 }).notNull(),
  stayDate: varchar("stay_date", { length: 20 }).notNull(),
  avatarUrl: text("avatar_url"),
});

export type Review = typeof reviewsTable.$inferSelect;
