"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import type {
  CategoryDTO,
  DashboardSummaryDTO,
  TransactionDTO,
} from "@/lib/data";
import { CategoryIcon } from "@/lib/category-icons";
import {
  formatDateGroupLabel,
  formatRupiah,
  formatShortDate,
  getMonthRange,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { AppShell } from "./app-shell";
import { ExpenseChart } from "./expense-chart";
import { TransactionModal } from "./transaction-modal";
import { useToast } from "./toast-provider";

type PeriodPreset = "this-month" | "last-month" | "custom";

interface DashboardClientProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
  initialSummary: DashboardSummaryDTO;
  initialCategories: CategoryDTO[];
  todayStr: string;
  initialOpenCreate?: boolean;
}

export function DashboardClient({
  user,
  initialSummary,
  initialCategories,
  todayStr,
  initialOpenCreate = false,
}: DashboardClientProps) {
  const { showToast } = useToast();

  const [summary, setSummary] = useState<DashboardSummaryDTO>(initialSummary);
  const [categories, setCategories] =
    useState<CategoryDTO[]>(initialCategories);
  const [preset, setPreset] = useState<PeriodPreset>("this-month");
  const [customFrom, setCustomFrom] = useState(initialSummary.from);
  const [customTo, setCustomTo] = useState(initialSummary.to);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(initialOpenCreate);
  const [editingTx, setEditingTx] = useState<TransactionDTO | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchSummary = useCallback(async (from: string, to: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/dashboard?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      setSummary(data.summary);
      setCategories(data.categories);
    } finally {
      setLoading(false);
    }
  }, []);

  const selectPreset = (nextPreset: PeriodPreset) => {
    setPreset(nextPreset);
    if (nextPreset === "this-month") {
      const range = getMonthRange(0);
      setCustomFrom(range.from);
      setCustomTo(range.to);
      fetchSummary(range.from, range.to);
    } else if (nextPreset === "last-month") {
      const range = getMonthRange(-1);
      setCustomFrom(range.from);
      setCustomTo(range.to);
      fetchSummary(range.from, range.to);
    }
  };

  const applyCustomRange = () => {
    if (!customFrom || !customTo) return;
    const from = customFrom <= customTo ? customFrom : customTo;
    const to = customFrom <= customTo ? customTo : customFrom;
    setCustomFrom(from);
    setCustomTo(to);
    fetchSummary(from, to);
  };

  const handleDelete = async (tx: TransactionDTO) => {
    setDeletingId(tx.id);
    try {
      const res = await fetch(`/api/transactions/${tx.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Gagal menghapus transaksi", "error");
        return;
      }
      showToast("Transaksi dihapus");
      fetchSummary(summary.from, summary.to);
    } finally {
      setDeletingId(null);
    }
  };

  const openCreateModal = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const openEditModal = (tx: TransactionDTO) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  // Group recent transactions by date
  const groupedRecent: Array<{ date: string; items: TransactionDTO[] }> = [];
  for (const tx of summary.recentTransactions) {
    const last = groupedRecent[groupedRecent.length - 1];
    if (last && last.date === tx.occurredOn) {
      last.items.push(tx);
    } else {
      groupedRecent.push({ date: tx.occurredOn, items: [tx] });
    }
  }

  const periodLabel =
    preset === "this-month"
      ? "bulan ini"
      : preset === "last-month"
        ? "bulan lalu"
        : `${formatShortDate(summary.from)} – ${formatShortDate(summary.to)}`;

  return (
    <AppShell user={user} onQuickAdd={openCreateModal}>
      <div className="space-y-6">
        {/* Top Greeting & Period Filter */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Halo, {user.name}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Ringkasan Keuangan
            </h1>
          </div>

          <div className="w-full sm:w-auto">
            <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => selectPreset("this-month")}
                className={cn(
                  "rounded-lg px-3 py-2 sm:py-1.5 text-xs font-semibold transition-all cursor-pointer text-center",
                  preset === "this-month"
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                Bulan Ini
              </button>
              <button
                type="button"
                onClick={() => selectPreset("last-month")}
                className={cn(
                  "rounded-lg px-3 py-2 sm:py-1.5 text-xs font-semibold transition-all cursor-pointer text-center",
                  preset === "last-month"
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                Bulan Lalu
              </button>
              <button
                type="button"
                onClick={() => selectPreset("custom")}
                className={cn(
                  "inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 sm:py-1.5 text-xs font-semibold transition-all cursor-pointer",
                  preset === "custom"
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <Calendar className="w-3.5 h-3.5" />
                Rentang
              </button>
            </div>
          </div>
        </div>

        {/* Custom Range Picker */}
        {preset === "custom" && (
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-end gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 shadow-2xs">
            <div>
              <label
                htmlFor="dash-from"
                className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1"
              >
                Dari Tanggal
              </label>
              <input
                id="dash-from"
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 min-h-[42px] text-base sm:text-xs font-medium text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="dash-to"
                className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1"
              >
                Sampai Tanggal
              </label>
              <input
                id="dash-to"
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 py-2 min-h-[42px] text-base sm:text-xs font-medium text-[var(--text-primary)]"
              />
            </div>
            <button
              type="button"
              onClick={applyCustomRange}
              className="col-span-2 sm:col-span-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 sm:py-2 min-h-[42px] text-xs font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              Terapkan
            </button>
          </div>
        )}

        {/* Insight Hero Banner */}
        {summary.transactionCount === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)] p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Catat pengeluaran pertamamu
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
              Mulai dengan mencatat 1 transaksi sederhana seperti makan siang
              atau ongkos hari ini. Grafikmu akan langsung terisi.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Catat Transaksi Pertama
            </button>
          </div>
        ) : summary.topExpenseCategory ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-5 py-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                style={{ backgroundColor: summary.topExpenseCategory.color }}
              >
                <CategoryIcon
                  name={summary.topExpenseCategory.icon}
                  className="w-5 h-5"
                />
              </span>
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Pengeluaran terbesar {periodLabel}
                </p>
                <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  {summary.topExpenseCategory.name} —{" "}
                  <span className="text-[var(--expense)] tabular-nums">
                    {formatRupiah(summary.topExpenseCategory.total)}
                  </span>{" "}
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    ({summary.topExpenseCategory.percentage}% dari total)
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Catat Lagi
            </button>
          </div>
        ) : null}

        {/* 3 KPI Summary Cards */}
        <div
          className={cn(
            "grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 transition-opacity",
            loading && "opacity-60"
          )}
        >
          <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Pemasukan
              </span>
              <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--income-soft)] text-[var(--income)]">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-2.5 sm:mt-3 text-base sm:text-2xl font-bold tabular-nums text-[var(--income)] truncate">
              {formatRupiah(summary.totalIncome)}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)] hidden sm:block">
              Uang masuk pada periode ini
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Pengeluaran
              </span>
              <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--expense-soft)] text-[var(--expense)]">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-2.5 sm:mt-3 text-base sm:text-2xl font-bold tabular-nums text-[var(--expense)] truncate">
              {formatRupiah(summary.totalExpense)}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)] hidden sm:block">
              Uang keluar pada periode ini
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Sisa Saldo
              </span>
              <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Wallet className="w-4 h-4" />
              </span>
            </div>
            <p
              className={cn(
                "mt-2 sm:mt-3 text-xl sm:text-2xl font-bold tabular-nums",
                summary.balance >= 0
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--expense)]"
              )}
            >
              {formatRupiah(summary.balance)}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Selisih pemasukan & pengeluaran
            </p>
          </div>
        </div>

        {/* Main Expense Chart */}
        <ExpenseChart
          data={summary.expenseByCategory}
          totalExpense={summary.totalExpense}
        />

        {/* Recent Transactions */}
        <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Transaksi Terbaru
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Catatan terkini pada periode {periodLabel}
              </p>
            </div>
            <Link
              href="/transaksi"
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors"
            >
              Lihat semua
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {groupedRecent.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              Belum ada transaksi yang tercatat di periode ini.
            </p>
          ) : (
            <div className="space-y-5">
              {groupedRecent.map((group) => (
                <div key={group.date}>
                  <p className="mb-2 text-xs font-semibold text-[var(--text-muted)]">
                    {formatDateGroupLabel(group.date, todayStr)}
                  </p>
                  <div className="divide-y divide-[var(--border-soft)] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)]/40">
                    {group.items.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg-subtle)]/40 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => openEditModal(tx)}
                          className="flex flex-1 items-center gap-3 min-w-0 text-left cursor-pointer"
                        >
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                            style={{ backgroundColor: tx.categoryColor }}
                          >
                            <CategoryIcon
                              name={tx.categoryIcon}
                              className="w-4 h-4"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                              {tx.note || tx.categoryName}
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">
                              {tx.categoryName}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                          <span
                            className={cn(
                              "text-sm font-bold tabular-nums mr-0.5",
                              tx.type === "income"
                                ? "text-[var(--income)]"
                                : "text-[var(--expense)]"
                            )}
                          >
                            {tx.type === "income" ? "+" : "-"}
                            {formatRupiah(tx.amount)}
                          </span>

                          <button
                            type="button"
                            onClick={() => openEditModal(tx)}
                            aria-label="Edit transaksi"
                            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(tx)}
                            disabled={deletingId === tx.id}
                            aria-label="Hapus transaksi"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--expense-soft)] hover:text-[var(--expense)] transition-colors disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        initialTransaction={editingTx}
        onSaved={() => fetchSummary(summary.from, summary.to)}
      />
    </AppShell>
  );
}
