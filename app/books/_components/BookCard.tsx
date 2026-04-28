import { type Book } from "@/lib/db";
import { updateProgress, setStatus, deleteBook } from "../actions";

const STATUS_PILL = {
  reading: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  want_to_read: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  finished:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
} as const;

const STATUS_LABEL = {
  reading: "Reading",
  want_to_read: "Want to read",
  finished: "Finished",
} as const;

export function BookCard({ book }: { book: Book }) {
  const pct =
    book.totalPages && book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : null;

  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-[family-name:var(--font-fraunces)] text-lg font-semibold text-stone-900 dark:text-stone-100 leading-tight">
            {book.title}
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 truncate">
            {book.author}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_PILL[book.status as keyof typeof STATUS_PILL]}`}
            >
              {STATUS_LABEL[book.status as keyof typeof STATUS_LABEL]}
            </span>
            {book.category && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                {book.category}
              </span>
            )}
          </div>
        </div>
        <form action={deleteBook}>
          <input type="hidden" name="id" value={book.id} />
          <button
            type="submit"
            className="text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition-colors text-sm"
            aria-label="Delete"
            title="Delete"
          >
            ✕
          </button>
        </form>
      </div>

      {book.status === "reading" && book.totalPages ? (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-stone-500 mb-1.5">
            <span>
              page {book.currentPage} of {book.totalPages}
            </span>
            <span className="font-medium text-amber-700 dark:text-amber-400">
              {pct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-600 dark:from-amber-400 dark:to-amber-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <form action={updateProgress} className="mt-3 flex gap-2">
            <input type="hidden" name="id" value={book.id} />
            <input
              name="currentPage"
              type="number"
              min="0"
              max={book.totalPages}
              defaultValue={book.currentPage}
              className="w-24 rounded-md border border-stone-300 dark:border-stone-700 px-2 py-1 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            />
            <button
              type="submit"
              className="rounded-md border border-stone-300 dark:border-stone-700 px-3 py-1 text-sm hover:bg-amber-50 dark:hover:bg-stone-800 transition-colors"
            >
              Update
            </button>
          </form>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {(["want_to_read", "reading", "finished"] as const)
          .filter((s) => s !== book.status)
          .map((s) => (
            <form key={s} action={setStatus}>
              <input type="hidden" name="id" value={book.id} />
              <input type="hidden" name="status" value={s} />
              <button
                type="submit"
                className="text-xs rounded-full border border-stone-300 dark:border-stone-700 px-2.5 py-1 text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
              >
                → {STATUS_LABEL[s]}
              </button>
            </form>
          ))}
      </div>
    </div>
  );
}
