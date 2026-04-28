import { currentUser } from "@clerk/nextjs/server";
import { listBooks } from "@/lib/books/queries";
import { getReadingStats } from "@/lib/books/agent-tools";

export default async function Dashboard() {
  const [user, books, stats] = await Promise.all([
    currentUser(),
    listBooks(),
    getReadingStats(),
  ]);

  const reading = books.filter((b) => b.status === "reading");
  const lastReadAt = books
    .map((b) => b.lastReadAt)
    .filter((d): d is Date => d != null)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  return (
    <div className="max-w-5xl mx-auto w-full p-6 sm:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Welcome back, {user?.firstName ?? user?.username ?? "reader"}.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Books finished" value={stats.finished} />
        <StatCard label="Currently reading" value={stats.reading} />
        <StatCard label="Want to read" value={stats.wantToRead} />
        <StatCard label="Total in library" value={stats.totalBooks} />
      </div>

      <section>
        <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-3">
          Currently reading
        </h2>
        {reading.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center text-zinc-500 text-sm">
            Nothing in progress.{" "}
            <a href="/books" className="underline">
              Add a book
            </a>{" "}
            or move one to &ldquo;Currently reading.&rdquo;
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {reading.map((b) => {
              const pct =
                b.totalPages && b.totalPages > 0
                  ? Math.min(100, Math.round((b.currentPage / b.totalPages) * 100))
                  : null;
              const remaining = b.totalPages
                ? Math.max(0, b.totalPages - b.currentPage)
                : null;
              return (
                <div
                  key={b.id}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950"
                >
                  <h3 className="font-medium truncate">{b.title}</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 truncate">
                    {b.author}
                  </p>
                  {b.totalPages ? (
                    <>
                      <div className="mt-3 flex justify-between text-xs text-zinc-500 mb-1">
                        <span>
                          page {b.currentPage} of {b.totalPages}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-black dark:bg-white"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-xs text-zinc-500 mt-2">
                        {remaining} {remaining === 1 ? "page" : "pages"} left
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-zinc-500 mt-3">
                      page {b.currentPage}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
          <div className="text-xs uppercase tracking-wider text-zinc-500">
            Last read
          </div>
          <div className="mt-1 text-sm">
            {lastReadAt ? formatRelative(lastReadAt) : "Never"}
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
          <div className="text-xs uppercase tracking-wider text-zinc-500">
            Account
          </div>
          <div className="mt-1 text-sm">
            {user?.emailAddresses[0]?.emailAddress ?? "—"}
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            Joined {user?.createdAt ? formatDate(new Date(user.createdAt)) : "—"}
          </div>
        </div>
      </section>

    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
      <div className="text-xs uppercase tracking-wider text-zinc-500">
        {label}
      </div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function formatDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatRelative(d: Date): string {
  const diff = Date.now() - d.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(d);
}
