import { listBooks } from "@/lib/books/queries";
import { AddBookForm } from "./_components/AddBookForm";
import { BookCard } from "./_components/BookCard";

const SECTION_DOT = {
  Reading: "bg-amber-500",
  "Want to read": "bg-sky-500",
  Finished: "bg-emerald-500",
} as const;

export default async function BooksPage() {
  const all = await listBooks();
  const groups = {
    reading: all.filter((b) => b.status === "reading"),
    want_to_read: all.filter((b) => b.status === "want_to_read"),
    finished: all.filter((b) => b.status === "finished"),
  };

  return (
    <div className="max-w-5xl mx-auto w-full p-6 sm:p-8 space-y-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl sm:text-4xl font-semibold tracking-tight">
            Books
          </h1>
          <p className="text-sm text-stone-500 mt-1">Your library.</p>
        </div>
        <AddBookForm />
      </div>

      {all.length === 0 && (
        <div className="rounded-xl border border-dashed border-amber-300/60 dark:border-stone-700 p-12 text-center text-stone-500 bg-amber-50/30 dark:bg-stone-900/30">
          No books yet. Add your first book to get started.
        </div>
      )}

      <Section
        title="Reading"
        books={groups.reading}
      />
      <Section
        title="Want to read"
        books={groups.want_to_read}
      />
      <Section
        title="Finished"
        books={groups.finished}
      />
    </div>
  );
}

function Section({
  title,
  books,
}: {
  title: keyof typeof SECTION_DOT;
  books: Awaited<ReturnType<typeof listBooks>>;
}) {
  if (books.length === 0) return null;
  return (
    <section>
      <h2 className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-3 flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${SECTION_DOT[title]}`} />
        {title} ({books.length})
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {books.map((b) => (
          <BookCard key={b.id} book={b} />
        ))}
      </div>
    </section>
  );
}
