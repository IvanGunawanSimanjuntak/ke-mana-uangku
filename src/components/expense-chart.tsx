"use client";

import { useState, useSyncExternalStore } from "react";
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
import { BarChart3, PieChart as PieChartIcon } from "lucide-react";
import type { CategoryBreakdownItem } from "@/lib/data";
import { CategoryIcon } from "@/lib/category-icons";
import { formatCompactRupiah, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ExpenseChartProps {
  data: CategoryBreakdownItem[];
  totalExpense: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: CategoryBreakdownItem;
  }>;
}

function ChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-2.5 shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="text-xs font-semibold text-[var(--text-primary)]">
          {item.name}
        </span>
      </div>
      <p className="mt-1 text-sm font-bold tabular-nums text-[var(--text-primary)]">
        {formatRupiah(item.total)}
      </p>
      <p className="text-[11px] text-[var(--text-muted)]">
        {item.percentage}% • {item.count} transaksi
      </p>
    </div>
  );
}

const emptySubscribe = () => () => {};

export function ExpenseChart({ data, totalExpense }: ExpenseChartProps) {
  const [chartType, setChartType] = useState<"donut" | "bar">("donut");
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Ke Mana Uangku?
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Sebaran pengeluaran berdasarkan kategori pada periode terpilih
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setChartType("donut")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
              chartType === "donut"
                ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <PieChartIcon className="w-3.5 h-3.5" />
            Donat
          </button>
          <button
            type="button"
            onClick={() => setChartType("bar")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
              chartType === "bar"
                ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Batang
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--text-muted)] mb-3">
            <PieChartIcon className="w-7 h-7" />
          </div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Belum ada pengeluaran di periode ini
          </p>
          <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
            Catat pengeluaran pertamamu untuk melihat grafik pembagian kategori
            secara otomatis.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Chart Container */}
          <div className="lg:col-span-5 relative h-56 sm:h-64 w-full">
            {mounted ? (
              chartType === "donut" ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data}
                        dataKey="total"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={68}
                        outerRadius={96}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {data.map((entry) => (
                          <Cell key={entry.categoryId} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center Total */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Total Keluar
                    </span>
                    <span className="mt-0.5 text-base sm:text-lg font-bold tabular-nums text-[var(--text-primary)]">
                      {formatRupiah(totalExpense)}
                    </span>
                  </div>
                </>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.slice(0, 6)}
                    layout="vertical"
                    margin={{ top: 4, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="var(--border-soft)"
                    />
                    <XAxis
                      type="number"
                      tickFormatter={(v) => formatCompactRupiah(Number(v))}
                      tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={80}
                      tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: "var(--bg-subtle)", opacity: 0.5 }}
                    />
                    <Bar dataKey="total" radius={[0, 8, 8, 0]} barSize={22}>
                      {data.slice(0, 6).map((entry) => (
                        <Cell key={entry.categoryId} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )
            ) : (
              <div className="h-full w-full animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
            )}
          </div>

          {/* Breakdown List */}
          <div className="lg:col-span-7 space-y-3">
            {data.map((item) => (
              <div
                key={item.categoryId}
                className="rounded-2xl border border-[var(--border-soft)]/80 bg-[var(--bg-page)]/60 px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: item.color }}
                    >
                      <CategoryIcon name={item.icon} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {item.count} transaksi • {item.percentage}%
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-bold tabular-nums text-[var(--text-primary)]">
                    {formatRupiah(item.total)}
                  </p>
                </div>

                <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
