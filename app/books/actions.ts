"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, books, type BookStatus } from "@/lib/db";
import { requireUserId } from "@/lib/books/queries";
import { CATEGORIES } from "./categories";
import { logger } from "@/lib/logger";
import { NotFoundError, ValidationError } from "@/lib/errors";

const log = logger.child({ module: "books/actions" });

const AddBookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  author: z.string().trim().min(1, "Author is required").max(200),
  totalPages: z.coerce.number().int().positive().max(10000).optional(),
  category: z.enum(CATEGORIES).optional(),
  status: z.enum(["want_to_read", "reading", "finished"]).default("want_to_read"),
});

const UpdateProgressSchema = z.object({
  id: z.string().uuid("Invalid book id"),
  currentPage: z.coerce.number().int().min(0).max(100000),
});

const SetStatusSchema = z.object({
  id: z.string().uuid("Invalid book id"),
  status: z.enum(["want_to_read", "reading", "finished"]),
});

const DeleteBookSchema = z.object({
  id: z.string().uuid("Invalid book id"),
});

function revalidateBookPaths() {
  revalidatePath("/books");
  revalidatePath("/");
  revalidatePath("/analysis");
}

export async function addBook(
  _prev: unknown,
  formData: FormData,
): Promise<{ success?: true; error?: string }> {
  try {
    const userId = await requireUserId();

    const parsed = AddBookSchema.safeParse({
      title: formData.get("title"),
      author: formData.get("author"),
      totalPages: formData.get("totalPages") || undefined,
      category: formData.get("category") || undefined,
      status: formData.get("status") || "want_to_read",
    });

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid input";
      log.warn("book.add_validation_failed", { message });
      return { error: message };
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

    log.info("book.added", {
      userId,
      title: parsed.data.title,
      status: parsed.data.status,
    });

    revalidateBookPaths();
    return { success: true };
  } catch (err) {
    log.error("book.add_failed", { err });
    return { error: err instanceof Error ? err.message : "Failed to add book" };
  }
}

export async function updateProgress(formData: FormData): Promise<void> {
  const userId = await requireUserId();

  const parsed = UpdateProgressSchema.safeParse({
    id: formData.get("id"),
    currentPage: formData.get("currentPage"),
  });
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid input";
    log.warn("book.update_progress_invalid", { message });
    throw new ValidationError(message);
  }
  const { id, currentPage } = parsed.data;

  const existing = await db
    .select()
    .from(books)
    .where(and(eq(books.id, id), eq(books.userId, userId)))
    .limit(1);
  const book = existing[0];
  if (!book) {
    log.warn("book.update_progress_not_found", { userId, bookId: id });
    throw new NotFoundError("Book not found");
  }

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

  log.info("book.progress_updated", {
    userId,
    bookId: id,
    currentPage,
    newStatus,
  });

  revalidateBookPaths();
}

export async function setStatus(formData: FormData): Promise<void> {
  const userId = await requireUserId();

  const parsed = SetStatusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid status";
    log.warn("book.set_status_invalid", { message });
    throw new ValidationError(message);
  }
  const { id, status } = parsed.data;

  const now = new Date();
  await db
    .update(books)
    .set({
      status,
      startedAt: status === "reading" ? now : undefined,
      finishedAt: status === "finished" ? now : null,
      lastReadAt:
        status === "reading" || status === "finished" ? now : undefined,
    })
    .where(and(eq(books.id, id), eq(books.userId, userId)));

  log.info("book.status_set", { userId, bookId: id, status });

  revalidateBookPaths();
}

export async function deleteBook(formData: FormData): Promise<void> {
  const userId = await requireUserId();

  const parsed = DeleteBookSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid id";
    log.warn("book.delete_invalid", { message });
    throw new ValidationError(message);
  }
  const { id } = parsed.data;

  await db
    .delete(books)
    .where(and(eq(books.id, id), eq(books.userId, userId)));

  log.info("book.deleted", { userId, bookId: id });

  revalidateBookPaths();
}
