import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { db, books, type Book } from "@/lib/db";
import { requireUserId } from "./queries";

export async function getMyLibrary(): Promise<{
  reading: Pick<Book, "title" | "author" | "category" | "currentPage" | "totalPages">[];
  wantToRead: Pick<Book, "title" | "author" | "category">[];
  finished: Pick<Book, "title" | "author" | "category" | "finishedAt">[];
}> {
  const userId = await requireUserId();
  const all = await db.select().from(books).where(eq(books.userId, userId));

  return {
    reading: all
      .filter((b) => b.status === "reading")
      .map((b) => ({
        title: b.title,
        author: b.author,
        category: b.category,
        currentPage: b.currentPage,
        totalPages: b.totalPages,
      })),
    wantToRead: all
      .filter((b) => b.status === "want_to_read")
      .map((b) => ({
        title: b.title,
        author: b.author,
        category: b.category,
      })),
    finished: all
      .filter((b) => b.status === "finished")
      .map((b) => ({
        title: b.title,
        author: b.author,
        category: b.category,
        finishedAt: b.finishedAt,
      })),
  };
}

export async function getRecentlyFinished(limit = 5): Promise<
  Pick<Book, "title" | "author" | "category" | "finishedAt">[]
> {
  const userId = await requireUserId();
  const rows = await db
    .select({
      title: books.title,
      author: books.author,
      category: books.category,
      finishedAt: books.finishedAt,
    })
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.status, "finished")))
    .orderBy(desc(books.finishedAt))
    .limit(Math.min(Math.max(limit, 1), 50));
  return rows;
}

export async function getReadingStats(): Promise<{
  totalBooks: number;
  reading: number;
  finished: number;
  wantToRead: number;
  categories: { category: string; count: number }[];
}> {
  const userId = await requireUserId();
  const all = await db
    .select({ status: books.status, category: books.category })
    .from(books)
    .where(eq(books.userId, userId));

  const reading = all.filter((b) => b.status === "reading").length;
  const finished = all.filter((b) => b.status === "finished").length;
  const wantToRead = all.filter((b) => b.status === "want_to_read").length;

  const catMap = new Map<string, number>();
  for (const b of all) {
    const key = b.category ?? "Uncategorized";
    catMap.set(key, (catMap.get(key) ?? 0) + 1);
  }
  const categories = Array.from(catMap, ([category, count]) => ({
    category,
    count,
  })).sort((a, b) => b.count - a.count);

  return {
    totalBooks: all.length,
    reading,
    finished,
    wantToRead,
    categories,
  };
}

// Suppress unused-import warning (sql is reserved for future query helpers).
void sql;
