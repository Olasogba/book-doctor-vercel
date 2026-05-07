import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db, books, type Book } from "@/lib/db";
import { requireUserId } from "./queries";
import {
  countByCategory,
  groupBooksByStatus,
  type CategoryCount,
} from "./aggregations";

export async function getMyLibrary(): Promise<{
  reading: Pick<Book, "title" | "author" | "category" | "currentPage" | "totalPages">[];
  wantToRead: Pick<Book, "title" | "author" | "category">[];
  finished: Pick<Book, "title" | "author" | "category" | "finishedAt">[];
}> {
  const userId = await requireUserId();
  const all = await db.select().from(books).where(eq(books.userId, userId));

  const grouped = groupBooksByStatus(all);

  return {
    reading: grouped.reading.map((b) => ({
      title: b.title,
      author: b.author,
      category: b.category,
      currentPage: b.currentPage,
      totalPages: b.totalPages,
    })),
    wantToRead: grouped.wantToRead.map((b) => ({
      title: b.title,
      author: b.author,
      category: b.category,
    })),
    finished: grouped.finished.map((b) => ({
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
  categories: CategoryCount[];
}> {
  const userId = await requireUserId();
  const all = await db
    .select({ status: books.status, category: books.category })
    .from(books)
    .where(eq(books.userId, userId));

  const grouped = groupBooksByStatus(all);

  return {
    totalBooks: all.length,
    reading: grouped.reading.length,
    finished: grouped.finished.length,
    wantToRead: grouped.wantToRead.length,
    categories: countByCategory(all),
  };
}
