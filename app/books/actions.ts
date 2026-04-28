"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, books, type BookStatus } from "@/lib/db";
import { requireUserId } from "@/lib/books/queries";
import { CATEGORIES } from "./categories";

const AddBookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  author: z.string().trim().min(1, "Author is required").max(200),
  totalPages: z.coerce.number().int().positive().max(10000).optional(),
  category: z.enum(CATEGORIES).optional(),
  status: z.enum(["want_to_read", "reading", "finished"]).default("want_to_read"),
});

export async function addBook(_prev: unknown, formData: FormData) {
  const userId = await requireUserId();

  const parsed = AddBookSchema.safeParse({
    title: formData.get("title"),
    author: formData.get("author"),
    totalPages: formData.get("totalPages") || undefined,
    category: formData.get("category") || undefined,
    status: formData.get("status") || "want_to_read",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const now = new Date();
  await db.insert(books).values({
    userId,
    title: parsed.data.title,
    author: parsed.data.author,
    totalPages: parsed.data.totalPages,
    category: parsed.data.category,
    status: parsed.data.status,
    startedAt: parsed.data.status === "reading" ? now : null,
    finishedAt: parsed.data.status === "finished" ? now : null,
    lastReadAt: parsed.data.status === "reading" ? now : null,
  });

  revalidatePath("/books");
  revalidatePath("/");
  revalidatePath("/analysis");
  return { success: true };
}

export async function updateProgress(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id"));
  const currentPage = Number(formData.get("currentPage"));

  if (!id || isNaN(currentPage) || currentPage < 0) {
    throw new Error("Invalid input");
  }

  const existing = await db
    .select()
    .from(books)
    .where(and(eq(books.id, id), eq(books.userId, userId)))
    .limit(1);
  const book = existing[0];
  if (!book) throw new Error("Not found");

  const now = new Date();
  const reachedEnd = !!book.totalPages && currentPage >= book.totalPages;
  const newStatus: BookStatus = reachedEnd ? "finished" : "reading";

  await db
    .update(books)
    .set({
      currentPage,
      status: newStatus,
      lastReadAt: now,
      startedAt: book.startedAt ?? now,
      finishedAt: reachedEnd ? (book.finishedAt ?? now) : book.finishedAt,
    })
    .where(and(eq(books.id, id), eq(books.userId, userId)));

  revalidatePath("/books");
  revalidatePath("/");
  revalidatePath("/analysis");
}

export async function setStatus(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as BookStatus;

  if (!["want_to_read", "reading", "finished"].includes(status)) {
    throw new Error("Invalid status");
  }

  const now = new Date();
  await db
    .update(books)
    .set({
      status,
      startedAt: status === "reading" ? now : undefined,
      finishedAt: status === "finished" ? now : null,
      lastReadAt: status === "reading" || status === "finished" ? now : undefined,
    })
    .where(and(eq(books.id, id), eq(books.userId, userId)));

  revalidatePath("/books");
  revalidatePath("/");
  revalidatePath("/analysis");
}

export async function deleteBook(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id"));

  await db
    .delete(books)
    .where(and(eq(books.id, id), eq(books.userId, userId)));

  revalidatePath("/books");
  revalidatePath("/");
  revalidatePath("/analysis");
}

