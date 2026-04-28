import { and, eq, isNull } from "drizzle-orm";
import {
  getFinishedByMonth,
  getCountsByCategory,
} from "@/lib/books/analytics";
import { getReadingStats } from "@/lib/books/agent-tools";
import { requireUserId } from "@/lib/books/queries";
import { db, books } from "@/lib/db";
import {
  CategoryBreakdownChart,
  FinishedByMonthChart,
} from "./_components/Charts";
import { AutoCategorizeButton } from "./_components/AutoCategorizeButton";

export default async function AnalysisPage() {
  const userId = await requireUserId();
  const [byMonth, byCategory, stats, uncategorized] = await Promise.all([
    getFinishedByMonth(12),
    getCountsByCategory(),
    getReadingStats(),
    db
      .select({ id: books.id })
      .from(books)
      .where(and(eq(books.userId, userId), isNull(books.category))),
  ]);

  const totalFinished = byMonth.reduce((s, m) => s + m.count, 0);

  return (
    <div className="max-w-5xl mx-auto w-full p-6 sm:p-8 space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl sm:text-4xl font-semibold tracking-tight">
          Analysis
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Patterns from your library.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Library" value={stats.totalBooks} accent="stone" />
        <Stat label="Finished (12 mo)" value={totalFinished} accent="emerald" />
        <Stat label="Reading" value={stats.reading} accent="amber" />
        <Stat label="Categories" value={byCategory.length} accent="sky" />
      </div>

      {stats.totalBooks > 0 && (
        <AutoCategorizeButton uncategorizedCount={uncategorized.length} />
      )}

      <FinishedByMonthChart data={byMonth} />
      <CategoryBreakdownChart data={byCategory} />

      {stats.totalBooks === 0 && (
        <p className="text-sm text-stone-500 text-center pt-4">
          Add books on the{" "}
          <a
            href="/books"
            className="text-amber-700 dark:text-amber-400 underline underline-offset-2"
          >
            Books page
          </a>{" "}
          to see analysis here.
        </p>
      )}
    </div>
  );
}

const ACCENT = {
  emerald:
    "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/60 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400",
  amber:
    "bg-amber-50 dark:bg-amber-500/10 border-amber-200/60 dark:border-amber-500/20 text-amber-700 dark:text-amber-400",
  sky: "bg-sky-50 dark:bg-sky-500/10 border-sky-200/60 dark:border-sky-500/20 text-sky-700 dark:text-sky-400",
  stone:
    "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-500",
} as const;

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: keyof typeof ACCENT;
}) {
  return (
    <div className={`rounded-xl border p-5 shadow-sm ${ACCENT[accent]}`}>
      <div className="text-xs uppercase tracking-wider opacity-90">
        {label}
      </div>
      <div className="mt-1 text-3xl font-semibold font-[family-name:var(--font-fraunces)] text-stone-900 dark:text-stone-100">
        {value}
      </div>
    </div>
  );
}
