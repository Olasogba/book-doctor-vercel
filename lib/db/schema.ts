import { pgTable, uuid, text, integer, timestamp, varchar, index } from "drizzle-orm/pg-core";

export const books = pgTable(
  "books",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    author: text("author").notNull(),
    category: text("category"),
    totalPages: integer("total_pages"),
    currentPage: integer("current_page").default(0).notNull(),
    status: varchar("status", { length: 20 }).default("want_to_read").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    lastReadAt: timestamp("last_read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("books_user_id_idx").on(table.userId)],
);

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
export type BookStatus = "want_to_read" | "reading" | "finished";
