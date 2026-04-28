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

// Warm coordinated palette: amber → terracotta → sage → blue → plum
const CATEGORY_COLORS = [
  "#d97706", // amber-600
  "#0284c7", // sky-600
  "#059669", // emerald-600
  "#9333ea", // purple-600
  "#dc2626", // red-600
  "#65a30d", // lime-600
  "#0891b2", // cyan-600
  "#db2777", // pink-600
  "#525252", // neutral-600
];

export function FinishedByMonthChart({ data }: { data: MonthBucket[] }) {
  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm">
      <h2 className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-4 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-amber-500" />
        Books finished per month
      </h2>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <defs>
            <linearGradient id="amberFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#d97706" stopOpacity={1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#78716c" }}
            stroke="#d6d3d1"
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "#78716c" }}
            stroke="#d6d3d1"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e7e5e4",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="count" fill="url(#amberFill)" radius={[6, 6, 0, 0]} />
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
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm">
        <h2 className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-4 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          By category
        </h2>
        <p className="text-sm text-stone-500">No data yet.</p>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-5 bg-white dark:bg-stone-900 shadow-sm">
      <h2 className="text-xs uppercase tracking-[0.15em] text-stone-500 mb-4 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-sky-500" />
        By category
      </h2>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="category"
            innerRadius={55}
            outerRadius={95}
            paddingAngle={3}
            label={({ name, value }) => `${name}: ${value}`}
            labelLine={false}
          >
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]}
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e7e5e4",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
