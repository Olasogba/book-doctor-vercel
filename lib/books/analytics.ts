import "server-only";
import { eq } from "drizzle-orm";
import { db, books } from "@/lib/db";
import { requireUserId } from "./queries";
import {
  bucketFinishedByMonth,
  countByCategory,
  type CategoryCount,
  type MonthBucket,
} from "./aggregations";

export type { MonthBucket } from "./aggregations";
export type CategoryBucket = CategoryCount;

export async function getFinishedByMonth(
  monthsBack = 12,
): Promise<MonthBucket[]> {
  const userId = await requireUserId();
  const rows = await db
    .select({ finishedAt: books.finishedAt })
    .from(books)
    .where(eq(books.userId, userId));

  return bucketFinishedByMonth(rows, monthsBack);
}

export async function getCountsByCategory(): Promise<CategoryCount[]> {
  const userId = await requireUserId();
  const all = await db
    .select({ category: books.category })
    .from(books)
    .where(eq(books.userId, userId));

  return countByCategory(all);
}
