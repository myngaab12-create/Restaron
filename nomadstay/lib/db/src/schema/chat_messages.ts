import { mysqlTable, serial, varchar, text, timestamp, mysqlEnum } from "drizzle-orm/mysql-core";

export const chatMessages = mysqlTable("chat_messages", {
  id: serial("id").primaryKey(),
  senderRole: mysqlEnum("sender_role", ["admin", "barmen"]).notNull(),
  senderName: varchar("sender_name", { length: 255 }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;