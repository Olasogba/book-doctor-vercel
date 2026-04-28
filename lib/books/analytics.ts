import "server-only";
import { eq } from "drizzle-orm";
import { db, books } from "@/lib/db";
import { requireUserId } from "./queries";

export type MonthBucket = { month: string; count: number };
export type CategoryBucket = { category: string; count: number };

export async function getFinishedByMonth(
  monthsBack = 12,
): Promise<MonthBucket[]> {
  const userId = await requireUserId();
  const all = await db
    .select({ finishedAt: books.finishedAt })
    .from(books)
    .where(eq(books.userId, userId));

  const buckets = new Map<string, number>();
  const now = new Date();
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.set(monthKey(d), 0);
  }

  for (const row of all) {
    if (!row.finishedAt) continue;
    const key = monthKey(row.finishedAt);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
  }

  return Array.from(buckets, ([month, count]) => ({ month, count }));
}

export async function getCountsByCategory(): Promise<CategoryBucket[]> {
  const userId = await requireUserId();
  const all = await db
    .select({ category: books.category })
    .from(books)
    .where(eq(books.userId, userId));

  const map = new Map<string, number>();
  for (const row of all) {
    const key = row.category ?? "Uncategorized";
    map.set(key, (map.get(key) ?? 0) + 1);
  }

  return Array.from(map, ([category, count]) => ({ category, count })).sort(
    (a, b) => b.count - a.count,
  );
}

function monthKey(d: Date): string {
  return d.toLocaleString(undefined, { month: "short", year: "2-digit" });
}
