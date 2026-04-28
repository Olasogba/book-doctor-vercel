import {
  getFinishedByMonth,
  getCountsByCategory,
} from "@/lib/books/analytics";
import { getReadingStats } from "@/lib/books/agent-tools";
import {
  CategoryBreakdownChart,
  FinishedByMonthChart,
} from "./_components/Charts";

export default async function AnalysisPage() {
  const [byMonth, byCategory, stats] = await Promise.all([
    getFinishedByMonth(12),
    getCountsByCategory(),
    getReadingStats(),
  ]);

  const totalFinished = byMonth.reduce((s, m) => s + m.count, 0);

  return (
    <div className="max-w-5xl mx-auto w-full p-6 sm:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Analysis</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Patterns from your library.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Library" value={stats.totalBooks} />
        <Stat label="Finished (12 mo)" value={totalFinished} />
        <Stat label="Currently reading" value={stats.reading} />
        <Stat label="Categories" value={byCategory.length} />
      </div>

      <FinishedByMonthChart data={byMonth} />
      <CategoryBreakdownChart data={byCategory} />

      {stats.totalBooks === 0 && (
        <p className="text-sm text-zinc-500 text-center pt-4">
          Add books on the{" "}
          <a href="/books" className="underline">
            Books page
          </a>{" "}
          to see analysis here.
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
      <div className="text-xs uppercase tracking-wider text-zinc-500">
        {label}
      </div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
