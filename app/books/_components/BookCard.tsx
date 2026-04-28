import { type Book } from "@/lib/db";
import { updateProgress, setStatus, deleteBook } from "../actions";

export function BookCard({ book }: { book: Book }) {
  const pct =
    book.totalPages && book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : null;

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <h3 className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
            {book.title}
          </h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 truncate">
            {book.author}
          </p>
          {book.category && (
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
              {book.category}
            </span>
          )}
        </div>
        <form action={deleteBook}>
          <input type="hidden" name="id" value={book.id} />
          <button
            type="submit"
            className="text-xs text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
            aria-label="Delete"
          >
            ✕
          </button>
        </form>
      </div>

      {book.status === "reading" && book.totalPages ? (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-zinc-500 mb-1">
            <span>
              page {book.currentPage} of {book.totalPages}
            </span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-black dark:bg-white"
              style={{ width: `${pct}%` }}
            />
          </div>
          <form action={updateProgress} className="mt-2 flex gap-2">
            <input type="hidden" name="id" value={book.id} />
            <input
              name="currentPage"
              type="number"
              min="0"
              max={book.totalPages}
              defaultValue={book.currentPage}
              className="w-24 rounded border border-zinc-300 dark:border-zinc-700 px-2 py-1 text-sm bg-transparent"
            />
            <button
              type="submit"
              className="rounded border border-zinc-300 dark:border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              Update
            </button>
          </form>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(["want_to_read", "reading", "finished"] as const)
          .filter((s) => s !== book.status)
          .map((s) => (
            <form key={s} action={setStatus}>
              <input type="hidden" name="id" value={book.id} />
              <input type="hidden" name="status" value={s} />
              <button
                type="submit"
                className="text-xs rounded border border-zinc-300 dark:border-zinc-700 px-2 py-1 hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                Move to {labelFor(s)}
              </button>
            </form>
          ))}
      </div>
    </div>
  );
}

function labelFor(s: "want_to_read" | "reading" | "finished") {
  if (s === "want_to_read") return "Want to read";
  if (s === "reading") return "Reading";
  return "Finished";
}
