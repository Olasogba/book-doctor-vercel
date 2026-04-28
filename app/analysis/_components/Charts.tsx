"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  MonthBucket,
  CategoryBucket,
} from "@/lib/books/analytics";

const CATEGORY_COLORS = [
  "#000000",
  "#525252",
  "#a3a3a3",
  "#3b82f6",
  "#22c55e",
  "#eab308",
  "#ef4444",
  "#a855f7",
  "#f97316",
];

export function FinishedByMonthChart({ data }: { data: MonthBucket[] }) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
      <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-4">
        Books finished per month
      </h2>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" fill="#000000" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBreakdownChart({
  data,
}: {
  data: CategoryBucket[];
}) {
  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-4">
          By category
        </h2>
        <p className="text-sm text-zinc-500">No data yet.</p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-950">
      <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-4">
        By category
      </h2>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="category"
            innerRadius={50}
            outerRadius={90}
            paddingAngle={2}
            label={(entry: { category: string; count: number }) =>
              `${entry.category}: ${entry.count}`
            }
          >
            {data.map((_, i) => (
              <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
