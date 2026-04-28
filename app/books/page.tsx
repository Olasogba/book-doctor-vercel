import { listBooks } from "@/lib/books/queries";
import { AddBookForm } from "./_components/AddBookForm";
import { BookCard } from "./_components/BookCard";

export default async function BooksPage() {
  const all = await listBooks();
  const groups = {
    reading: all.filter((b) => b.status === "reading"),
    want_to_read: all.filter((b) => b.status === "want_to_read"),
    finished: all.filter((b) => b.status === "finished"),
  };

  return (
    <div className="max-w-4xl mx-auto w-full p-6 sm:p-8 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Books</h1>
        <AddBookForm />
      </div>

      {all.length === 0 && (
        <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center text-zinc-500">
          No books yet. Add your first book to get started.
        </div>
      )}

      <Section title="Currently reading" books={groups.reading} />
      <Section title="Want to read" books={groups.want_to_read} />
      <Section title="Finished" books={groups.finished} />
    </div>
  );
}

function Section({
  title,
  books,
}: {
  title: string;
  books: Awaited<ReturnType<typeof listBooks>>;
}) {
  if (books.length === 0) return null;
  return (
    <section>
      <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-3">
        {title} ({books.length})
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {books.map((b) => (
          <BookCard key={b.id} book={b} />
        ))}
      </div>
    </section>
  );
}
