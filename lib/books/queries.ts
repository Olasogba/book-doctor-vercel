import "server-only";
import { auth } from "@clerk/nextjs/server";
import { and, desc, eq } from "drizzle-orm";
import { db, books, type Book, type BookStatus } from "@/lib/db";
import { UnauthorizedError } from "@/lib/errors";

export async function requireUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) throw new UnauthorizedError();
  return userId;
}

export async function listBooks(): Promise<Book[]> {
  const userId = await requireUserId();
  return db
    .select()
    .from(books)
    .where(eq(books.userId, userId))
    .orderBy(desc(books.createdAt));
}

export async function listBooksByStatus(status: BookStatus): Promise<Book[]> {
  const userId = await requireUserId();
  return db
    .select()
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.status, status)))
    .orderBy(desc(books.lastReadAt), desc(books.createdAt));
}

export async function getBook(id: string): Promise<Book | undefined> {
  const userId = await requireUserId();
  const rows = await db
    .select()
    .from(books)
    .where(and(eq(books.id, id), eq(books.userId, userId)))
    .limit(1);
  return rows[0];
}
