"use server";

import { generateText, stepCountIs } from "ai";
import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, books } from "@/lib/db";
import { requireUserId } from "@/lib/books/queries";
import { CATEGORIES, type Category } from "@/app/books/categories";
import { logger, newRequestId } from "@/lib/logger";
import { CATEGORIZATION_AGENT_PROMPT } from "@/lib/agents/prompts";
import { AGENT_LIMITS, categorizationModel } from "@/lib/agents/config";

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
  const requestId = newRequestId();
  const start = Date.now();
  const log = logger.child({ requestId, action: "autoCategorize" });

  let userId: string;
  try {
    userId = await requireUserId();
  } catch (err) {
    log.warn("autoCategorize.unauthorized", { err });
    return { count: 0, groups: [], error: "Unauthorized" };
  }

  const reqLog = log.child({ userId });

  const uncategorized = await db
    .select({
      id: books.id,
      title: books.title,
      author: books.author,
    })
    .from(books)
    .where(and(eq(books.userId, userId), isNull(books.category)));

  reqLog.info("autoCategorize.start", { uncategorizedCount: uncategorized.length });

  if (uncategorized.length === 0) {
    return { count: 0, groups: [] };
  }

  const bookMap = new Map(uncategorized.map((b) => [b.id, b]));
  const assigned: CategorizedBook[] = [];

  try {
    const { id: modelId, model } = categorizationModel();
    const { usage } = await generateText({
      model,
      stopWhen: stepCountIs(AGENT_LIMITS.categorizationMaxSteps),
      system: CATEGORIZATION_AGENT_PROMPT,
      prompt: `Categorize these ${uncategorized.length} ${
        uncategorized.length === 1 ? "book" : "books"
      }:\n\n${uncategorized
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
            const toolStart = Date.now();
            let persisted = 0;
            let skippedUnknownIds = 0;

            for (const item of items) {
              const book = bookMap.get(item.id);
              if (!book) {
                skippedUnknownIds++;
                continue;
              }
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
              persisted++;
            }

            reqLog.info("autoCategorize.tool.assignCategories", {
              ms: Date.now() - toolStart,
              persisted,
              skippedUnknownIds,
              total: items.length,
            });

            return { ok: true, count: persisted };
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

    reqLog.info("autoCategorize.finish", {
      model: modelId,
      ms: Date.now() - start,
      assigned: assigned.length,
      requested: uncategorized.length,
      tokens: usage,
    });

    revalidatePath("/analysis");
    revalidatePath("/books");
    revalidatePath("/");

    return { count: assigned.length, groups };
  } catch (err) {
    reqLog.error("autoCategorize.failed", { err, ms: Date.now() - start });
    return {
      count: 0,
      groups: [],
      error: err instanceof Error ? err.message : "Categorization failed",
    };
  }
}
