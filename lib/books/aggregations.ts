/**
 * Pure aggregation helpers — no DB, no auth, no Next runtime.
 * Safe to unit test in isolation.
 */

export type StatusBucketed<T> = {
  reading: T[];
  wantToRead: T[];
  finished: T[];
};

export type StatusValue = "reading" | "want_to_read" | "finished";

export function groupBooksByStatus<T extends { status: string }>(
  rows: T[],
): StatusBucketed<T> {
  const reading: T[] = [];
  const wantToRead: T[] = [];
  const finished: T[] = [];
  for (const r of rows) {
    if (r.status === "reading") reading.push(r);
    else if (r.status === "want_to_read") wantToRead.push(r);
    else if (r.status === "finished") finished.push(r);
  }
  return { reading, wantToRead, finished };
}

export type CategoryCount = { category: string; count: number };

export function countByCategory(
  rows: { category: string | null }[],
  fallbackLabel = "Uncategorized",
): CategoryCount[] {
  const map = new Map<string, number>();
  for (const r of rows) {
    const key = r.category ?? fallbackLabel;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map, ([category, count]) => ({ category, count })).sort(
    (a, b) => b.count - a.count,
  );
}

export type MonthBucket = { month: string; count: number };

export function monthKey(d: Date): string {
  return d.toLocaleString(undefined, { month: "short", year: "2-digit" });
}

export function bucketFinishedByMonth(
  rows: { finishedAt: Date | null }[],
  monthsBack: number,
  now: Date = new Date(),
): MonthBucket[] {
  const buckets = new Map<string, number>();
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.set(monthKey(d), 0);
  }

  for (const row of rows) {
    if (!row.finishedAt) continue;
    const key = monthKey(row.finishedAt);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
  }

  return Array.from(buckets, ([month, count]) => ({ month, count }));
}
