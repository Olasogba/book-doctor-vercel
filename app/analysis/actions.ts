"use server";

import { generateText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, books } from "@/lib/db";
import { requireUserId } from "@/lib/books/queries";
import { CATEGORIES, type Category } from "@/app/books/categories";

export type CategorizedBook = {
  id: string;
  title: string;
  author: string;
  category: Category;
  rationale?: string;
};

export type AutoCategorizeResult = {
  count: number;
  groups: { category: Category; books: CategorizedBook[] }[];
  error?: string;
};

export async function autoCategorize(): Promise<AutoCategorizeResult> {
  const userId = await requireUserId();

  const uncategorized = await db
    .select({
      id: books.id,
      title: books.title,
      author: books.author,
    })
    .from(books)
    .where(and(eq(books.userId, userId), isNull(books.category)));

  if (uncategorized.length === 0) {
    return { count: 0, groups: [] };
  }

  const bookMap = new Map(uncategorized.map((b) => [b.id, b]));
  const assigned: CategorizedBook[] = [];

  try {
    await generateText({
      model: openai("gpt-4o-mini"),
      stopWhen: stepCountIs(3),
      system: `You are a book-categorization agent. You receive a list of books with ids, titles, and authors. Your job is to assign each book to exactly ONE of the predefined categories: ${CATEGORIES.join(", ")}.

Reason briefly about each book (genre, topic, author's body of work). Use "Other" only when no other category genuinely fits. Once you have decided categories for ALL books in the list, call the assignCategories tool ONCE with the full set of decisions. Do not ask the user follow-up questions.`,
      prompt: `Categorize these ${uncategorized.length} ${
        uncategorized.length === 1 ? "book" : "books"
      }:

${uncategorized
  .map((b) => `- id=${b.id} | "${b.title}" by ${b.author}`)
  .join("\n")}`,
      tools: {
        assignCategories: {
          description:
            "Persist the chosen category for each book. Call this exactly once with the full set of decisions.",
          inputSchema: z.object({
            items: z
              .array(
                z.object({
                  id: z.string(),
                  category: z.enum(CATEGORIES),
                  rationale: z
                    .string()
                    .describe("One short sentence explaining the choice."),
                }),
              )
              .min(1),
          }),
          execute: async ({ items }) => {
            for (const item of items) {
              const book = bookMap.get(item.id);
              if (!book) continue;
              await db
                .update(books)
                .set({ category: item.category })
                .where(
                  and(eq(books.id, item.id), eq(books.userId, userId)),
                );
              assigned.push({
                id: item.id,
                title: book.title,
                author: book.author,
                category: item.category,
                rationale: item.rationale,
              });
            }
            return { ok: true, count: items.length };
          },
        },
      },
    });

    const groupMap = new Map<Category, CategorizedBook[]>();
    for (const a of assigned) {
      const list = groupMap.get(a.category) ?? [];
      list.push(a);
      groupMap.set(a.category, list);
    }
    const groups = Array.from(groupMap, ([category, books]) => ({
      category,
      books,
    })).sort((a, b) => b.books.length - a.books.length);

    revalidatePath("/analysis");
    revalidatePath("/books");
    revalidatePath("/");

    return { count: assigned.length, groups };
  } catch (e) {
    return {
      count: 0,
      groups: [],
      error: e instanceof Error ? e.message : "Categorization failed",
    };
  }
}
