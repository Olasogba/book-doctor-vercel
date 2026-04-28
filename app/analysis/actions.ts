"use server";

import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, books } from "@/lib/db";
import { requireUserId } from "@/lib/books/queries";
import { CATEGORIES } from "@/app/books/categories";

export async function autoCategorize(): Promise<{
  count: number;
  error?: string;
}> {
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
    return { count: 0 };
  }

  try {
    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: z.object({
        categorizations: z
          .array(
            z.object({
              id: z.string().describe("The book id provided in the prompt"),
              category: z.enum(CATEGORIES),
            }),
          )
          .describe("One entry per book"),
      }),
      prompt: `Assign each of these books to exactly ONE of these categories:
${CATEGORIES.join(", ")}

Books:
${uncategorized.map((b) => `- id=${b.id} | "${b.title}" by ${b.author}`).join("\n")}

Pick the category that best fits the book's primary genre / topic. Use "Other" only if no other category is a reasonable fit. Return one categorization per book using its exact id.`,
    });

    const validIds = new Set(uncategorized.map((b) => b.id));
    let updated = 0;
    for (const c of object.categorizations) {
      if (!validIds.has(c.id)) continue;
      await db
        .update(books)
        .set({ category: c.category })
        .where(and(eq(books.id, c.id), eq(books.userId, userId)));
      updated++;
    }

    revalidatePath("/analysis");
    revalidatePath("/books");
    revalidatePath("/");

    return { count: updated };
  } catch (e) {
    return {
      count: 0,
      error: e instanceof Error ? e.message : "Categorization failed",
    };
  }
}
