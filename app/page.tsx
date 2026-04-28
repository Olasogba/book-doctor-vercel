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
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl sm:text-4xl font-semibold tracking-tight">
          Dashboard
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Welcome back, {user?.firstName ?? user?.username ?? "reader"}.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Finished"
          value={stats.finished}
          color="emerald"
        />
        <StatCard
          label="Reading"
          value={stats.reading}
          color="amber"
        />
        <StatCard
          label="Want to read"
          value={stats.wantToRead}
          color="sky"
        />
        <StatCard
          label="Library"
          value={stats.totalBooks}
          color="stone"
        />
      </div>

      <section>
        <SectionHeading>Currently reading</SectionHeading>
        {reading.length === 0 ? (
          <div className="rounded-xl border border-dashed border-amber-300/60 dark:border-stone-700 p-10 text-center text-stone-500 text-sm bg-amber-50/30 dark:bg-stone-900/30">
            Nothing in progress.{" "}
            <a
              href="/books"
              className="text-amber-700 dark:text-amber-400 underline underline-offset-2"
            >
              Add a book
            </a>{" "}
            or move one to &ldquo;Currently reading.&rdquo;
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reading.map((b) => {
              const pct =
                b.totalPages && b.totalPages > 0
                  ? Math.min(
                      100,
                      Math.round((b.currentPage / b.totalPages) * 100),
                    )
                  : null;
              const remaining = b.totalPages
                ? Math.max(0, b.totalPages - b.currentPage)
                : null;
              return (
                <div
                  key={b.id}
                  className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm hover:shadow-md transition-shadow"
                >
                  <h3 className="font-[family-name:var(--font-fraunces)] text-lg font-semibold truncate">
                    {b.title}
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 truncate">
                    {b.author}
                  </p>
                  {b.totalPages ? (
                    <>
                      <div className="mt-4 flex justify-between text-xs text-stone-500 mb-1.5">
                        <span>
                          page {b.currentPage} of {b.totalPages}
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
                      <p className="text-xs text-stone-500 mt-2">
                        {remaining} {remaining === 1 ? "page" : "pages"} left
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-stone-500 mt-3">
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
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm">
          <div className="text-xs uppercase tracking-wider text-stone-500">
            Last read
          </div>
          <div className="mt-1 text-lg font-medium">
            {lastReadAt ? formatRelative(lastReadAt) : "Never"}
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm">
          <div className="text-xs uppercase tracking-wider text-stone-500">
            Account
          </div>
          <div className="mt-1 text-sm">
            {user?.emailAddresses[0]?.emailAddress ?? "—"}
          </div>
          <div className="text-xs text-stone-500 mt-1">
            Joined {user?.createdAt ? formatDate(new Date(user.createdAt)) : "—"}
          </div>
        </div>
      </section>
    </div>
  );
}

const STAT_STYLES = {
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    border: "border-emerald-200/60 dark:border-emerald-500/20",
    label: "text-emerald-700 dark:text-emerald-400",
    value: "text-emerald-900 dark:text-emerald-200",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-500/10",
    border: "border-amber-200/60 dark:border-amber-500/20",
    label: "text-amber-700 dark:text-amber-400",
    value: "text-amber-900 dark:text-amber-200",
  },
  sky: {
    bg: "bg-sky-50 dark:bg-sky-500/10",
    border: "border-sky-200/60 dark:border-sky-500/20",
    label: "text-sky-700 dark:text-sky-400",
    value: "text-sky-900 dark:text-sky-200",
  },
  stone: {
    bg: "bg-white dark:bg-stone-900",
    border: "border-stone-200 dark:border-stone-800",
    label: "text-stone-500",
    value: "text-stone-900 dark:text-stone-100",
  },
} as const;

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: keyof typeof STAT_STYLES;
}) {
  const s = STAT_STYLES[color];
  return (
    <div
      className={`rounded-xl border ${s.border} ${s.bg} p-5 shadow-sm`}
    >
      <div className={`text-xs uppercase tracking-wider ${s.label}`}>
        {label}
      </div>
      <div className={`mt-1 text-3xl font-semibold ${s.value} font-[family-name:var(--font-fraunces)]`}>
        {value}
      </div>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-3 flex items-center gap-2">
      <span className="h-px w-6 bg-amber-400/60" />
      {children}
    </h2>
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
