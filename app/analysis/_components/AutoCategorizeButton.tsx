"use client";

import { useState, useTransition } from "react";
import { autoCategorize, type AutoCategorizeResult } from "../actions";
import type { Category } from "@/app/books/categories";

const CATEGORY_DOT: Record<Category, string> = {
  Fiction: "bg-purple-500",
  "Non-fiction": "bg-emerald-500",
  "Self-help": "bg-amber-500",
  Biography: "bg-rose-500",
  Science: "bg-sky-500",
  Technology: "bg-indigo-500",
  Philosophy: "bg-violet-500",
  History: "bg-orange-500",
  Other: "bg-stone-400",
};

export function AutoCategorizeButton({
  uncategorizedCount,
}: {
  uncategorizedCount: number;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<AutoCategorizeResult | null>(null);

  const hasWork = uncategorizedCount > 0;
  const showAllSet = !hasWork && !result;

  if (showAllSet) {
    return (
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-medium flex items-center gap-2">
            <span className="text-base">✨</span>
            Categorization Agent
          </h2>
          <p className="text-sm text-stone-500 mt-1">
            All books in your library are categorized.
          </p>
        </div>
        <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
          ✓ All set
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-200/60 dark:border-amber-500/20 bg-gradient-to-br from-amber-50 to-white dark:from-amber-500/10 dark:to-stone-900 shadow-sm overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-medium flex items-center gap-2">
              <span className="text-base">✨</span>
              Categorization Agent
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
              {hasWork
                ? `${uncategorizedCount} ${
                    uncategorizedCount === 1 ? "book has" : "books have"
                  } no category. The agent reads the title and author, picks the best category, and lists each book under it.`
                : result
                  ? "Agent has finished. Add more books to run it again."
                  : "Nothing to categorize."}
            </p>
          </div>
          {hasWork && (
            <button
              onClick={() => {
                setResult(null);
                startTransition(async () => {
                  const r = await autoCategorize();
                  setResult(r);
                });
              }}
              disabled={pending}
              className="rounded-md bg-amber-600 text-white px-4 py-2 text-sm font-medium hover:bg-amber-700 shadow-sm disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {pending ? "Thinking…" : "Run agent"}
            </button>
          )}
        </div>
      </div>

      {pending && (
        <div className="px-5 pb-5 text-sm text-stone-500 italic flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          Reading titles, weighing genre, deciding category…
        </div>
      )}

      {result && !pending && (
        <div className="border-t border-amber-200/40 dark:border-amber-500/20 px-5 py-4 bg-white/70 dark:bg-stone-950/40">
          {result.error ? (
            <p className="text-sm text-red-600 dark:text-red-400">
              {result.error}
            </p>
          ) : result.count === 0 ? (
            <p className="text-sm text-stone-500">
              No books needed categorizing.
            </p>
          ) : (
            <>
              <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium mb-3">
                ✓ Categorized {result.count}{" "}
                {result.count === 1 ? "book" : "books"} across{" "}
                {result.groups.length}{" "}
                {result.groups.length === 1 ? "category" : "categories"}.
              </p>
              <div className="space-y-4">
                {result.groups.map((g) => (
                  <div key={g.category}>
                    <h3 className="text-xs uppercase tracking-[0.15em] text-stone-600 dark:text-stone-400 mb-2 flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${CATEGORY_DOT[g.category]}`}
                      />
                      {g.category}
                      <span className="text-stone-400 normal-case tracking-normal">
                        ({g.books.length})
                      </span>
                    </h3>
                    <ul className="space-y-1.5 ml-4">
                      {g.books.map((b) => (
                        <li key={b.id} className="text-sm">
                          <div className="font-medium text-stone-800 dark:text-stone-200">
                            {b.title}
                            <span className="text-stone-500 font-normal">
                              {" "}
                              — {b.author}
                            </span>
                          </div>
                          {b.rationale && (
                            <div className="text-xs text-stone-500 italic mt-0.5">
                              {b.rationale}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
