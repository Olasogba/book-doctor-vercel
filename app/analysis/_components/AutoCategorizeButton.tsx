"use client";

import { useState, useTransition } from "react";
import { autoCategorize } from "../actions";

export function AutoCategorizeButton({
  uncategorizedCount,
}: {
  uncategorizedCount: number;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ count: number; error?: string } | null>(
    null,
  );

  if (uncategorizedCount === 0 && !result) {
    return (
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-medium">AI Categorize</h2>
          <p className="text-sm text-stone-500 mt-1">
            All books in your library are already categorized.
          </p>
        </div>
        <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
          ✓ All set
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-200/60 dark:border-amber-500/20 p-5 bg-gradient-to-br from-amber-50 to-white dark:from-amber-500/10 dark:to-stone-900 shadow-sm">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-medium flex items-center gap-2">
            <span className="text-base">✨</span>
            AI Categorize
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            {uncategorizedCount > 0
              ? `${uncategorizedCount} ${uncategorizedCount === 1 ? "book has" : "books have"} no category yet. Let AI suggest one based on title and author.`
              : "Run again to categorize new uncategorized books."}
          </p>
        </div>
        <button
          onClick={() => {
            setResult(null);
            startTransition(async () => {
              const r = await autoCategorize();
              setResult(r);
            });
          }}
          disabled={pending || uncategorizedCount === 0}
          className="rounded-md bg-amber-600 text-white px-4 py-2 text-sm font-medium hover:bg-amber-700 shadow-sm disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          {pending ? "Categorizing…" : "Run"}
        </button>
      </div>
      {result && (
        <div className="mt-3 text-sm">
          {result.error ? (
            <p className="text-red-600 dark:text-red-400">
              {result.error}
            </p>
          ) : result.count > 0 ? (
            <p className="text-emerald-700 dark:text-emerald-400">
              ✓ Categorized {result.count}{" "}
              {result.count === 1 ? "book" : "books"}.
            </p>
          ) : (
            <p className="text-stone-500">No books needed categorizing.</p>
          )}
        </div>
      )}
    </div>
  );
}
