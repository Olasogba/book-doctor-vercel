import { describe, it, expect } from "vitest";
import {
  bucketFinishedByMonth,
  countByCategory,
  groupBooksByStatus,
  monthKey,
} from "@/lib/books/aggregations";

describe("groupBooksByStatus", () => {
  it("partitions rows by status", () => {
    const rows = [
      { status: "reading", id: 1 },
      { status: "want_to_read", id: 2 },
      { status: "finished", id: 3 },
      { status: "reading", id: 4 },
      { status: "unknown", id: 5 },
    ];
    const out = groupBooksByStatus(rows);
    expect(out.reading).toHaveLength(2);
    expect(out.wantToRead).toHaveLength(1);
    expect(out.finished).toHaveLength(1);
  });

  it("returns empty buckets when input is empty", () => {
    const out = groupBooksByStatus([]);
    expect(out.reading).toEqual([]);
    expect(out.wantToRead).toEqual([]);
    expect(out.finished).toEqual([]);
  });
});

describe("countByCategory", () => {
  it("counts categories and labels nulls as Uncategorized", () => {
    const rows = [
      { category: "Fiction" },
      { category: "Fiction" },
      { category: "Science" },
      { category: null },
      { category: null },
      { category: null },
    ];
    const out = countByCategory(rows);
    expect(out).toEqual([
      { category: "Uncategorized", count: 3 },
      { category: "Fiction", count: 2 },
      { category: "Science", count: 1 },
    ]);
  });

  it("respects a custom fallback label", () => {
    const out = countByCategory([{ category: null }], "Unknown");
    expect(out[0]).toEqual({ category: "Unknown", count: 1 });
  });

  it("returns descending counts", () => {
    const rows = [
      { category: "A" },
      { category: "B" },
      { category: "B" },
      { category: "C" },
      { category: "C" },
      { category: "C" },
    ];
    const counts = countByCategory(rows).map((c) => c.count);
    expect(counts).toEqual([3, 2, 1]);
  });
});

describe("bucketFinishedByMonth", () => {
  it("creates the requested number of monthly buckets", () => {
    const now = new Date(2025, 5, 15);
    const out = bucketFinishedByMonth([], 6, now);
    expect(out).toHaveLength(6);
    out.forEach((b) => expect(b.count).toBe(0));
  });

  it("counts only books finished within the rolling window", () => {
    const now = new Date(2025, 5, 15);
    const inWindow = new Date(2025, 4, 1);
    const outOfWindow = new Date(2024, 0, 1);

    const out = bucketFinishedByMonth(
      [
        { finishedAt: inWindow },
        { finishedAt: inWindow },
        { finishedAt: outOfWindow },
        { finishedAt: null },
      ],
      6,
      now,
    );

    const total = out.reduce((sum, b) => sum + b.count, 0);
    expect(total).toBe(2);
  });

  it("uses month-year shorthand keys", () => {
    expect(monthKey(new Date(2025, 0, 5))).toMatch(/Jan 25/);
  });
});
